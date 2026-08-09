# NatureVeda — Yoga + Market Brand Suggestions + Bug Fix

Everything in this zip mirrors your repo's exact folder structure. To apply:
extract this zip's contents directly into your local `NatureVeda/` project
root, overwriting files where prompted, then commit and push as usual.

```
unzip naturveda-updates.zip -d NatureVeda/
cd NatureVeda
git add .
git commit -m "Add yoga feature, market brand suggestions, fix dosha bug"
git push
```

Vercel + Render will auto-redeploy from the push, same as always.

---

## 1. Bug fix (confirmed, applied)

**`apps/web/data/doshaQuestions.js`** — the "When stressed" question had its
`text` and `dosha` fields swapped on all 3 options, which silently broke
scoring for that question. Fixed and verified — all 20 questions now follow
the same Vata → Pitta → Kapha pattern as the rest of the file.

## 2. New: Yoga Explorer (`/yoga`)

- **`apps/web/pages/yoga.js`** — new page, same search/filter/card pattern
  as your Plants page. Click a card to expand benefits + numbered
  step-by-step instructions.
- **`apps/web/components/YogaImage.js`** — new component, same
  fallback-on-error pattern as `PlantImage.js`, pointed at
  `/yoga-images/<slug>.svg`.
- **`apps/web/public/yoga-images/*.svg`** (23 files) — original, hand-built
  line-art icons, one per pose. Not photographs — no copyright risk, ~1KB
  each, served statically by Vercel (zero Render backend impact). If you
  later get real photographed step sequences, swap them into this folder
  under the same filenames and nothing else needs to change.
- **`ml/datasets/yoga/yoga_asanas.csv`** + **`apps/web/public/data/yoga.json`**
  — 23 asanas/pranayama practices: name, Sanskrit name, dosha effect,
  benefits, how-to, duration, precautions, and a `conditions_helped` tag
  list used for matching.
- **`apps/web/components/NavBar.js`** — added a "Yoga" nav link.

## 3. New: Market Brand Suggestions

- **`ml/datasets/market_brands/market_brands.csv`** +
  **`apps/web/public/data/market_brands.json`** — 47 real-brand entries
  (Patanjali, Baidyanath, Himalaya, Dabur, etc.) mapped to plant names, e.g.
  Guduchi → Patanjali Giloy Ghanvati.
- No "confirmed in-stock nearby" feature — that would need the Google
  Places API (billing-enabled Google Cloud account required). What's built
  instead is honest and free: "You may check: Patanjali stores, Baidyanath
  outlets, and online on Amazon/1mg" — general availability guidance, not a
  stock guarantee.

## 4. Backend: `symptoms.py` + `reports.py`

Both `/api/symptoms/check` and `/api/reports/scan` now attach
`suggested_yoga` and `market_brands` to each result, using the same
keyword-overlap matching style already in your code (extended with fuzzy
substring matching so word forms like "stressed"/"stress" still connect).

**Important — crash safety:** every new lookup is wrapped in its own
try/except. If the yoga or market-brand CSV is ever missing or malformed,
the endpoint still returns your existing plant + homeopathy results
correctly — it just omits the new fields instead of failing the whole
request. Verified this directly by simulating a broken CSV path.

**Storage/memory impact:** the two new CSVs total under 60KB combined —
negligible next to your existing `ml/datasets` folder (~198MB). They're
read the same way `plants.csv` already is, so there's no new memory
pattern introduced for Render's free-tier limit.

## 5. Frontend: `symptom-checker.js` + `report-scanner.js`

Both pages now render a "Recommended Yoga" section and an "Also Available
As" (market brand) section under each remedy suggestion, styled to match
the existing plant/homeopathy boxes already on those pages.

---

## Testing performed before packaging

- All 20 dosha questions checked programmatically for the Vata/Pitta/Kapha
  field-order bug — confirmed clean.
- `symptoms.py` and `reports.py` re-imported and smoke-tested with real
  symptom text and real lab test names (LDL Cholesterol, TSH, Hemoglobin) —
  confirmed matching plants, yoga, and brands all return correctly.
- Simulated a broken/missing yoga CSV on both endpoints — confirmed
  existing plant/homeopathy results still return instead of the request
  failing.
- All modified/new `.js` files bundled through `esbuild` to catch syntax
  errors before packaging — all clean.
- Verified the exact JSON shape returned by `reports.py` matches what
  `report-scanner.js` expects to render (`market_brands[i].products[j]`).

## Known gaps, described honestly

- Yoga coverage: of 89 non-emergency symptoms in your dataset, 57 return a
  relevant yoga suggestion. The remaining ~32 (acne, toothache, hair
  thinning, etc.) genuinely don't have a sensible yoga match, so they
  correctly return nothing rather than a forced, irrelevant suggestion.
- Market brand coverage: 47 branded products across the most commonly
  recommended plants. Less common plants in your 61-species/56-symptom-plant
  list won't show a brand suggestion — they simply don't render that
  section, no error.
- Yoga images are original SVG line art, not photographs, since no
  licensed photo source was set up yet (flagged as a prerequisite in your
  earlier planning conversation). Swappable later without touching any
  component logic.
