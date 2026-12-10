import threading
import re

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

EMERGENCY_MESSAGE = (
    "This sounds like it could be a medical emergency. Please seek immediate "
    "medical attention or contact local emergency services. This app cannot "
    "provide guidance for this situation."
)

# Minimum similarity score for a match to be considered meaningful at all.
# Without this, a near-zero-similarity row can still land in the top-k slice
# and get treated as a real match (this is what caused the false-emergency bug).
MIN_CONFIDENCE = 0.12

# An emergency row only triggers the emergency response when it is a
# genuinely strong match. Combined with stop-word removal below, this stops
# filler words ("i am feeling ...") from producing a false emergency.
EMERGENCY_MIN_CONFIDENCE = 0.22

# Hinglish / Hindi phrases mapped to the English wording used in the
# symptom dataset. Longer phrases are listed first so they win over their
# shorter parts (e.g. "sir dard" before "dard"). TF-IDF can only match words
# it has seen, so translating common phrases up front is what makes
# Hinglish input work.
HINGLISH_PHRASES = [
    ("seene mein dard", "chest pain"), ("seene me dard", "chest pain"),
    ("sans lene mein takleef", "difficulty breathing"), ("saans lene mein takleef", "difficulty breathing"),
    ("sans phoolna", "difficulty breathing"), ("saans phoolna", "difficulty breathing"),
    ("sir dard", "headache"), ("sar dard", "headache"), ("sir mein dard", "headache"),
    ("sar me dard", "headache"), ("sir me dard", "headache"), ("sardard", "headache"),
    ("pet dard", "stomach cramps"), ("pet mein dard", "stomach cramps"), ("pet me dard", "stomach cramps"),
    ("pet kharab", "upset stomach"), ("pet phoolna", "bloated stomach"),
    ("gale mein dard", "sore throat"), ("gale me dard", "sore throat"), ("gala kharab", "sore throat"),
    ("jodo mein dard", "joint pain"), ("jodon mein dard", "joint pain"), ("ghutno mein dard", "joint pain"),
    ("ghutne mein dard", "joint pain"), ("badan dard", "body ache"), ("body dard", "body ache"),
    ("baal jhad", "hair falling"), ("baal gir", "hair falling"), ("balo ka girna", "hair falling"),
    ("neend nahi", "trouble sleeping"), ("neend nhi", "trouble sleeping"), ("neend ki problem", "trouble sleeping"),
    ("bhook nahi", "poor appetite"), ("bhookh nahi", "poor appetite"),
    ("naak band", "blocked nose"), ("naak bandh", "blocked nose"), ("naak behna", "blocked nose"),
    ("khoon aa", "bleeding"), ("khoon beh", "bleeding"),
    ("bukhar", "fever"), ("bukhaar", "fever"), ("khansi", "cough"), ("khasi", "cough"),
    ("zukam", "cold"), ("jukam", "cold"), ("sardi", "cold"),
    ("kamzori", "weakness weak"), ("thakan", "tired fatigue"), ("thakaan", "tired fatigue"),
    ("chakkar", "dizzy"), ("ulti", "vomit"), ("dast", "loose motions"), ("kabz", "constipated"),
    ("kabj", "constipated"), ("ghabrahat", "anxious"), ("ghabrahat", "anxious"), ("tanav", "stress"),
    ("tension", "stress"), ("chinta", "anxious"), ("jalan", "burning"), ("khujli", "itchy"),
    ("pasina", "sweating"), ("dard", "pain"),
    ("सिर दर्द", "headache"), ("सिरदर्द", "headache"), ("बुखार", "fever"), ("खांसी", "cough"),
    ("सर्दी", "cold"), ("जुकाम", "cold"), ("पेट दर्द", "stomach cramps"), ("कमजोरी", "weakness weak"),
    ("थकान", "tired fatigue"), ("चक्कर", "dizzy"), ("उल्टी", "vomit"), ("कब्ज", "constipated"),
    ("नींद नहीं", "trouble sleeping"), ("सीने में दर्द", "chest pain"), ("गले में दर्द", "sore throat"),
    ("दर्द", "pain"),
]

# Common word-form variants TF-IDF won't connect on its own (no stemming).
WORD_VARIANTS = {
    "dizzy": "dizziness",
    "dizzier": "dizziness",
    "vomiting": "vomit",
    "vomited": "vomit",
    "nauseous": "nausea",
    "nauseated": "nausea",
    "coughing": "cough",
    "aching": "ache",
    "aches": "ache",
}


def _normalize(text: str) -> str:
    text = text.lower()
    for phrase, english in HINGLISH_PHRASES:
        if phrase in text:
            text = text.replace(phrase, " " + english + " ")
    words = re.findall(r"[a-zA-Z]+", text)
    words = [WORD_VARIANTS.get(w, w) for w in words]
    return " ".join(words)


class SymptomMatcher:
    def __init__(self, csv_path: str):
        self.df = pd.read_csv(csv_path)
        self.reference_texts = self.df["symptom_text"].tolist()
        self._normalized_refs = [_normalize(t) for t in self.reference_texts]
        self._vectorizer = None
        self._reference_matrix = None
        self._lock = threading.Lock()

    def _ensure_fitted(self):
        if self._vectorizer is None:
            with self._lock:
                if self._vectorizer is None:
                    self._vectorizer = TfidfVectorizer(stop_words="english")
                    self._reference_matrix = self._vectorizer.fit_transform(
                        self._normalized_refs
                    )

    def match(self, user_text: str, top_k: int = 3):
        self._ensure_fitted()

        query_vec = self._vectorizer.transform([_normalize(user_text)])
        scores = cosine_similarity(query_vec, self._reference_matrix)[0]

        top_k = min(top_k, len(self.reference_texts))
        top_indices = scores.argsort()[::-1][:top_k]

        matches = []
        for idx in top_indices:
            score = float(scores[idx])
            if score < MIN_CONFIDENCE:
                continue

            row = self.df.iloc[int(idx)]
            if row["severity_flag"] == "emergency":
                if score < EMERGENCY_MIN_CONFIDENCE:
                    continue
                return {
                    "emergency": True,
                    "message": EMERGENCY_MESSAGE,
                }
            matches.append(
                {
                    "matched_symptom": row["symptom_text"],
                    "dosha_imbalance": row["dosha_imbalance"],
                    "recommended_plant": row["recommended_plant"],
                    "recommended_therapy": row["recommended_therapy"],
                    "severity_flag": row["severity_flag"],
                    "confidence": score,
                }
            )

        return {
            "emergency": False,
            "matches": matches,
            "disclaimer": (
                "This is traditional wellness guidance, "
                "not a medical diagnosis."
            ),
        }
