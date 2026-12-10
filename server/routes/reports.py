"""
Health report scanning routes -- accepts an uploaded report image and
returns parsed, flagged values with a clear non-diagnostic disclaimer,
plus relevant Ayurvedic plant AND homeopathic remedy suggestions for any
flagged (high/low) values.
"""

import shutil
import tempfile
import os
import random
from pathlib import Path
from urllib.parse import quote

import pandas as pd
from fastapi import APIRouter, UploadFile, File
from services.report_parser import extract_text_from_image, parse_report_text

router = APIRouter()

BASE_DIR = Path(__file__).resolve().parent.parent.parent
PLANTS_CSV = BASE_DIR / "ml" / "datasets" / "plants" / "metadata" / "plants.csv"
HOMEOPATHY_CSV = BASE_DIR / "ml" / "datasets" / "homeopathy" / "homeopathy_remedies.csv"
YOGA_CSV = BASE_DIR / "ml" / "datasets" / "yoga" / "yoga_asanas.csv"
MARKET_BRANDS_CSV = BASE_DIR / "ml" / "datasets" / "market_brands" / "market_brands.csv"

PLANT_IMAGES_DIR = BASE_DIR / "ml" / "datasets" / "plants" / "images_lite"

ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".docx"}

TEST_KEYWORD_MAP = {
    "rbc": "immunity",
    "hematocrit": "immunity",
    "pcv": "immunity",
    "mcv": "immunity",
    "mch": "immunity",
    "platelet": "immunity",
    "cholesterol": "cholesterol",
    "ldl": "cholesterol",
    "hdl": "heart",
    "triglyceride": "metabolism",
    "glucose": "blood sugar",
    "sugar": "blood sugar",
    "hba1c": "blood sugar",
    "tsh": "energy",
    "thyroid": "energy",
    "hemoglobin": "immunity",
    "wbc": "immunity",
    "vitamin d": "immunity",
    "vitamin b12": "energy",
}

HOMEOPATHY_KEYWORD_MAP = {
    "rbc": "weak",
    "hematocrit": "weak",
    "pcv": "weak",
    "mcv": "weak",
    "mch": "weak",
    "platelet": "weak",
    # Search terms must actually occur in homeopathy_remedies.csv's
    # key_symptoms_indicated column ("heart" / "fatigue" never did, which
    # silently returned nothing for most tests).
    "cholesterol": "sluggish",
    "ldl": "sluggish",
    "hdl": "sluggish",
    "triglyceride": "overeating",
    "glucose": "exhaustion",
    "sugar": "exhaustion",
    "hba1c": "exhaustion",
    "tsh": "sluggish",
    "thyroid": "sluggish",
    "hemoglobin": "weak",
    "wbc": "fever",
    "vitamin d": "weak",
    "vitamin b12": "exhaustion",
}

# Maps a flagged lab test to a search term against yoga_asanas.csv's
# 'conditions_helped' column -- same keyword-routing approach as the two
# maps above, so a flagged value also surfaces a relevant asana, not just
# a plant/homeopathy remedy.
YOGA_KEYWORD_MAP = {
    "rbc": "energy",
    "hematocrit": "energy",
    "pcv": "energy",
    "mcv": "energy",
    "mch": "energy",
    "platelet": "energy",
    "cholesterol": "heart",
    "ldl": "heart",
    "hdl": "heart",
    "triglyceride": "metabolism",
    "glucose": "metabolism",
    "sugar": "metabolism",
    "hba1c": "metabolism",
    "tsh": "thyroid",
    "thyroid": "thyroid",
    "hemoglobin": "energy",
    "wbc": "immunity",
    "vitamin d": "energy",
    "vitamin b12": "fatigue",
}


def _plant_image_url(plant_name: str):
    """URL path of one reference photo for this plant (served by main.py), or None."""
    try:
        folder = PLANT_IMAGES_DIR / plant_name
        if not folder.exists():
            return None
        images = [
            f for f in os.listdir(folder)
            if f.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))
        ]
        if not images:
            return None
        return f"/plant-images/{quote(plant_name)}/{quote(random.choice(images))}"
    except Exception:
        return None


def _suggest_plants_for_row(test_name: str, plants_df: pd.DataFrame):
    test_lower = test_name.lower()
    search_term = None
    for keyword, term in TEST_KEYWORD_MAP.items():
        if keyword in test_lower:
            search_term = term
            break

    if not search_term:
        return []

    matches = plants_df[
        plants_df["key_benefits"].str.lower().str.contains(search_term, na=False)
    ]
    records = matches.head(2)[
        ["name", "key_benefits", "preparation", "dosage", "duration", "safety_notes"]
    ].to_dict(orient="records")
    for record in records:
        record["image"] = _plant_image_url(record["name"])
    return records


def _suggest_homeopathy_for_row(test_name: str, homeopathy_df: pd.DataFrame):
    test_lower = test_name.lower()
    search_term = None
    for keyword, term in HOMEOPATHY_KEYWORD_MAP.items():
        if keyword in test_lower:
            search_term = term
            break

    if not search_term:
        return []

    matches = homeopathy_df[
        homeopathy_df["key_symptoms_indicated"]
        .str.lower()
        .str.contains(search_term, na=False)
    ]
    return matches.head(2)[
        ["remedy_name", "key_symptoms_indicated", "potency_common", "usage_notes"]
    ].to_dict(orient="records")


def _suggest_yoga_for_row(test_name: str, yoga_df: pd.DataFrame):
    test_lower = test_name.lower()
    search_term = None
    for keyword, term in YOGA_KEYWORD_MAP.items():
        if keyword in test_lower:
            search_term = term
            break

    if not search_term:
        return []

    matches = yoga_df[
        yoga_df["conditions_helped"].str.lower().str.contains(search_term, na=False)
    ]
    return matches.head(2)[
        ["name", "sanskrit_name", "dosha_effect", "benefits", "how_to", "duration", "precautions"]
    ].to_dict(orient="records")


def _suggest_market_brands_for_plants(suggested_plants, brands_df: pd.DataFrame):
    """For each suggested plant on this row, attach readymade branded products if any exist."""
    if not suggested_plants:
        return []
    results = []
    seen = set()
    for plant in suggested_plants:
        name = plant.get("name", "")
        if not name or name.lower() in seen:
            continue
        seen.add(name.lower())
        rows = brands_df[brands_df["plant_name"].str.lower() == name.lower()]
        if not rows.empty:
            results.append(
                {
                    "plant_name": name,
                    "products": rows.head(2)[
                        ["brand_product_name", "brand", "product_type", "where_to_buy"]
                    ].to_dict(orient="records"),
                }
            )
    return results


@router.post("/scan")
async def scan_report(file: UploadFile = File(...)):
    """
    Accepts a PDF, PNG, JPEG, or DOCX health report upload, OCRs it via a
    hosted OCR API, and returns structured, flagged values along with
    relevant Ayurvedic plant and homeopathic remedy suggestions for any
    out-of-range results.
    """
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return {
            "error": f"Unsupported file type '{ext}'. Allowed: "
                     f"{', '.join(sorted(ALLOWED_EXTENSIONS))}"
        }

    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
            shutil.copyfileobj(file.file, tmp)
            tmp_path = tmp.name

        if ext in {".png", ".jpg", ".jpeg", ".pdf"}:
            raw_text = extract_text_from_image(tmp_path)
        else:
            return {"error": "DOCX parsing not yet implemented in this starter version."}

        result = parse_report_text(raw_text)

        if result.get("parsed_rows"):
            plants_df = pd.read_csv(PLANTS_CSV)
            homeopathy_df = pd.read_csv(HOMEOPATHY_CSV)
            # Load these separately with their own guards: if either
            # dataset is missing/malformed, plant + homeopathy suggestions
            # (which already worked before this feature existed) must
            # still be returned rather than failing the whole scan.
            try:
                yoga_df = pd.read_csv(YOGA_CSV)
            except Exception as e:
                print("YOGA CSV LOAD ERROR (non-fatal):", type(e).__name__, str(e)[:200])
                yoga_df = None
            try:
                brands_df = pd.read_csv(MARKET_BRANDS_CSV)
            except Exception as e:
                print("MARKET BRANDS CSV LOAD ERROR (non-fatal):", type(e).__name__, str(e)[:200])
                brands_df = None

            for row in result["parsed_rows"]:
                if row["flag"] in ("high", "low"):
                    row["suggested_plants"] = _suggest_plants_for_row(
                        row["test_name"], plants_df
                    )
                    row["suggested_homeopathy"] = _suggest_homeopathy_for_row(
                        row["test_name"], homeopathy_df
                    )
                    try:
                        row["suggested_yoga"] = (
                            _suggest_yoga_for_row(row["test_name"], yoga_df)
                            if yoga_df is not None
                            else []
                        )
                    except Exception as e:
                        print("YOGA ROW SUGGESTION ERROR (non-fatal):", type(e).__name__, str(e)[:200])
                        row["suggested_yoga"] = []
                    try:
                        row["market_brands"] = (
                            _suggest_market_brands_for_plants(row["suggested_plants"], brands_df)
                            if brands_df is not None
                            else []
                        )
                    except Exception as e:
                        print("MARKET BRAND ROW SUGGESTION ERROR (non-fatal):", type(e).__name__, str(e)[:200])
                        row["market_brands"] = []
                else:
                    row["suggested_plants"] = []
                    row["suggested_homeopathy"] = []
                    row["suggested_yoga"] = []
                    row["market_brands"] = []

        return result

    except Exception as e:
        short_error = f"{type(e).__name__}: {str(e)[:200]}"
        print("REPORT SCAN ERROR:", short_error)
        return {
            "error": "scan_failed",
            "message": f"Couldn't process this report: {short_error}",
        }

    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)
