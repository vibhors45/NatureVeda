// 14 questions across Physical, Physiological, Mental, and Lifestyle
// categories. Trimmed down from an earlier 20-question version by removing
// genuine redundancies (e.g. "under pressure at work" duplicated "when
// stressed"; "which weather bothers you" duplicated "temperature
// preference") and merging closely related questions (appetite +
// digestion into one). Every question also carries a 4th "Other" option
// with dosha: null -- the assessment page shows a free-text box for it
// instead of scoring it toward any dosha, since self-described answers
// don't map cleanly to Vata/Pitta/Kapha.

const OTHER_OPTION = {
  text: "Other (describe in your own words)",
  dosha: null,
};

export const doshaQuestions = [
  {
    "question": "What is your natural body frame?",
    "category": "Physical",
    "options": [
      { "text": "Thin, light, hard to gain weight", "dosha": "Vata" },
      { "text": "Medium, muscular, moderate build", "dosha": "Pitta" },
      { "text": "Broad, heavy, gains weight easily", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "How would you describe your skin?",
    "category": "Physical",
    "options": [
      { "text": "Dry, thin, cool to touch", "dosha": "Vata" },
      { "text": "Warm, oily, prone to redness or rashes", "dosha": "Pitta" },
      { "text": "Thick, moist, smooth, cool", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "How are your joints?",
    "category": "Physical",
    "options": [
      { "text": "Prominent, crack often, thin", "dosha": "Vata" },
      { "text": "Loose, flexible, moderate", "dosha": "Pitta" },
      { "text": "Large, well-lubricated, thick", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "How would you describe your appetite and digestion?",
    "category": "Physiological",
    "options": [
      { "text": "Irregular appetite, variable digestion — gas or bloating common", "dosha": "Vata" },
      { "text": "Strong appetite, fast digestion — occasional acidity or heartburn", "dosha": "Pitta" },
      { "text": "Steady but low appetite, slow digestion — heavy feeling after meals", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "How do you sleep?",
    "category": "Physiological",
    "options": [
      { "text": "Light, interrupted, restless", "dosha": "Vata" },
      { "text": "Moderate, sound but short", "dosha": "Pitta" },
      { "text": "Deep, heavy, hard to wake up", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "How is your energy through the day?",
    "category": "Physiological",
    "options": [
      { "text": "Comes in bursts, fluctuates", "dosha": "Vata" },
      { "text": "Steady with intense focus periods", "dosha": "Pitta" },
      { "text": "Slow to start, steady and enduring", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "What temperature and weather do you prefer?",
    "category": "Physiological",
    "options": [
      { "text": "Warmth — feels cold easily, dislikes cold/windy weather", "dosha": "Vata" },
      { "text": "Cool — feels hot easily or sweats, dislikes hot weather", "dosha": "Pitta" },
      { "text": "Adapts well — prefers warm-dry over cold-damp weather", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "When stressed, you tend to",
    "category": "Mental",
    "options": [
      { "text": "Feel anxious, worried, overwhelmed", "dosha": "Vata" },
      { "text": "Feel irritable, frustrated, angry", "dosha": "Pitta" },
      { "text": "Withdraw, become quiet, avoidant", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "How is your memory?",
    "category": "Mental",
    "options": [
      { "text": "Quick to learn, quick to forget", "dosha": "Vata" },
      { "text": "Sharp, clear, good recall", "dosha": "Pitta" },
      { "text": "Slow to learn, but retains long-term", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "How do you make decisions?",
    "category": "Mental",
    "options": [
      { "text": "Quick, sometimes impulsive, changes mind", "dosha": "Vata" },
      { "text": "Decisive, analytical, focused", "dosha": "Pitta" },
      { "text": "Slow, thoughtful, resistant to change", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "What is your general temperament?",
    "category": "Mental",
    "options": [
      { "text": "Enthusiastic, creative, easily excited", "dosha": "Vata" },
      { "text": "Confident, competitive, goal-driven", "dosha": "Pitta" },
      { "text": "Calm, patient, easygoing", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "How do you speak?",
    "category": "Lifestyle",
    "options": [
      { "text": "Fast, talkative, jumps between topics", "dosha": "Vata" },
      { "text": "Sharp, precise, persuasive", "dosha": "Pitta" },
      { "text": "Slow, deliberate, calm", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "What exercise do you prefer?",
    "category": "Lifestyle",
    "options": [
      { "text": "Variety, tires quickly", "dosha": "Vata" },
      { "text": "Competitive or intense activity", "dosha": "Pitta" },
      { "text": "Steady, low-intensity, needs motivation to start", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  },
  {
    "question": "How do you react to change?",
    "category": "Lifestyle",
    "options": [
      { "text": "Adapt quickly but get unsettled", "dosha": "Vata" },
      { "text": "Adapt if it makes logical sense", "dosha": "Pitta" },
      { "text": "Resist change, prefer routine", "dosha": "Kapha" },
      OTHER_OPTION,
    ]
  }
];
