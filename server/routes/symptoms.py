"""
Symptom checker routes -- exposes the free-text symptom matcher as an API.
Enriched with full plant details (preparation, dosage, safety) so results
show actionable guidance, not just a plant/therapy name -- and now also
enriched with relevant homeopathic remedy suggestions alongside the
Ayurvedic plant recommendation, matching the same pattern used in the
report scanner.
"""

import re
from pathlib import Path

import pandas as pd
from fastapi import APIRouter
from pydantic import BaseModel

from services.symptom_matcher import SymptomMatcher

router = APIRouter()

BASE_DIR = Path(__file__).resolve().parent.parent.parent
SYMPTOM_CSV = BASE_DIR / "ml" / "datasets" / "symptoms" / "symptom_remedy_pairs.csv"
PLANTS_CSV = BASE_DIR / "ml" / "datasets" / "plants" / "metadata" / "plants.csv"
HOMEOPATHY_CSV = BASE_DIR / "ml" / "datasets" / "homeopathy" / "homeopathy_remedies.csv"
YOGA_CSV = BASE_DIR / "ml" / "datasets" / "yoga" / "yoga_asanas.csv"
MARKET_BRANDS_CSV = BASE_DIR / "ml" / "datasets" / "market_brands" / "market_brands.csv"

matcher = SymptomMatcher(str(SYMPTOM_CSV))

# Words too common to be useful as a matching signal between the matched
# symptom text and a homeopathic remedy's indicated symptoms.
STOPWORDS = {
    "a", "an", "the", "of", "in", "on", "with", "and", "or", "to", "from",
    "is", "are", "at", "by", "for", "worse", "better",
}


class SymptomQuery(BaseModel):
    text: str


def _enrich_with_plant_details(matches):
    """Attach full plant info (preparation, dosage, safety) to each match."""
    if not matches:
        return matches
    plants_df = pd.read_csv(PLANTS_CSV)
    for match in matches:
        plant_name = match.get("recommended_plant", "")
        info = plants_df[plants_df["name"].str.lower() == str(plant_name).lower()]
        match["plant_details"] = info.iloc[0].to_dict() if not info.empty else None
    return matches


def _words(text: str):
    return {
        w for w in re.findall(r"[a-zA-Z]+", str(text).lower())
        if w not in STOPWORDS and len(w) > 2
    }


def _suggest_homeopathy_for_match(matched_symptom: str, homeopathy_df: pd.DataFrame, top_k: int = 2):
    """
    Find homeopathic remedies whose indicated symptoms share the most
    keywords with the matched symptom text -- same spirit as the
    keyword-based matching in reports.py, but general-purpose since
    symptom phrasing is free-form rather than a fixed set of lab test
    names.
    """
    query_words = _words(matched_symptom)
    if not query_words:
        return []

    scored = homeopathy_df.copy()
    scored["_score"] = scored["key_symptoms_indicated"].apply(
        lambda text: len(query_words & _words(text))
    )
    scored = scored[scored["_score"] > 0].sort_values("_score", ascending=False)

    return scored.head(top_k)[
        ["remedy_name", "key_symptoms_indicated", "potency_common", "usage_notes"]
    ].to_dict(orient="records")


def _enrich_with_homeopathy(matches):
    """Attach relevant homeopathic remedy suggestions to each match."""
    if not matches:
        return matches
    homeopathy_df = pd.read_csv(HOMEOPATHY_CSV)
    for match in matches:
        match["suggested_homeopathy"] = _suggest_homeopathy_for_match(
            match.get("matched_symptom", ""), homeopathy_df
        )
    return matches


def _fuzzy_word_overlap(query_words: set, ref_words: set) -> int:
    """
    Count how many words in query_words 'match' a word in ref_words, where a
    match means exact equality OR one word contains the other as a
    substring (handles common word-form gaps like asleep/sleep,
    stressed/stress, dizziness/dizzy without a full stemming library).
    """
    count = 0
    for qw in query_words:
        for rw in ref_words:
            if qw == rw or qw in rw or rw in qw:
                count += 1
                break
    return count


def _suggest_yoga_for_match(matched_symptom: str, yoga_df: pd.DataFrame, top_k: int = 2):
    """
    Find yoga asanas whose 'conditions_helped' keyword list overlaps most
    with the matched symptom text, using fuzzy (substring-tolerant) word
    matching so near-miss word forms still connect.
    """
    query_words = _words(matched_symptom)
    if not query_words:
        return []

    scored = yoga_df.copy()
    scored["_score"] = scored["conditions_helped"].apply(
        lambda text: _fuzzy_word_overlap(query_words, _words(str(text).replace(",", " ")))
    )
    scored = scored[scored["_score"] > 0].sort_values("_score", ascending=False)

    return scored.head(top_k)[
        ["name", "sanskrit_name", "dosha_effect", "benefits", "how_to", "duration", "precautions"]
    ].to_dict(orient="records")


def _enrich_with_yoga(matches):
    """
    Attach relevant yoga asana suggestions to each match. Fails safe: if
    the yoga dataset is missing/malformed or matching throws for any
    reason, the existing plant + homeopathy results are still returned
    untouched rather than failing the whole request.
    """
    if not matches:
        return matches
    try:
        yoga_df = pd.read_csv(YOGA_CSV)
        for match in matches:
            match["suggested_yoga"] = _suggest_yoga_for_match(
                match.get("matched_symptom", ""), yoga_df
            )
    except Exception as e:
        print("YOGA SUGGESTION ERROR (non-fatal):", type(e).__name__, str(e)[:200])
        for match in matches:
            match.setdefault("suggested_yoga", [])
    return matches


def _suggest_market_brands_for_plant(plant_name: str, brands_df: pd.DataFrame, top_k: int = 2):
    """Find readymade branded products for a recommended plant, if any exist."""
    if not plant_name:
        return []
    rows = brands_df[brands_df["plant_name"].str.lower() == str(plant_name).lower()]
    return rows.head(top_k)[
        ["brand_product_name", "brand", "product_type", "where_to_buy"]
    ].to_dict(orient="records")


def _enrich_with_market_brands(matches):
    """
    Attach readymade branded product suggestions for each recommended
    plant. Fails safe, same reasoning as _enrich_with_yoga above.
    """
    if not matches:
        return matches
    try:
        brands_df = pd.read_csv(MARKET_BRANDS_CSV)
        for match in matches:
            match["market_brands"] = _suggest_market_brands_for_plant(
                match.get("recommended_plant", ""), brands_df
            )
    except Exception as e:
        print("MARKET BRAND SUGGESTION ERROR (non-fatal):", type(e).__name__, str(e)[:200])
        for match in matches:
            match.setdefault("market_brands", [])
    return matches


@router.post("/check")
def check_symptom(query: SymptomQuery):
    """
    Accepts free-text symptom input (English, Hindi, or Hinglish) and
    returns the closest matching traditional remedies -- including full
    plant preparation/dosage/safety details and relevant homeopathic
    remedy suggestions -- or an emergency flag.
    """
    result = matcher.match(query.text)

    if not result.get("emergency") and result.get("matches"):
        result["matches"] = _enrich_with_plant_details(result["matches"])
        result["matches"] = _enrich_with_homeopathy(result["matches"])
        result["matches"] = _enrich_with_yoga(result["matches"])
        result["matches"] = _enrich_with_market_brands(result["matches"])

    return result