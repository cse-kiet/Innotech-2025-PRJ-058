# backend/ml_model.py
import re

HAZARD_KEYWORDS = [
    "tsunami", "storm surge", "storm", "cyclone", "flood", "flooding",
    "high waves", "swell", "coastal current", "erosion", "inundation"
]
URGENT_TOKENS = ["urgent", "emergency", "evacuate", "danger", "warning", "alert"]

def classify_hazard(text: str):
    if not isinstance(text, str):
        text = ""
    t = text.lower()

    hazard_type, hazard_score, is_hazard = "non_hazard", 0.0, False
    for kw in HAZARD_KEYWORDS:
        if kw in t:
            hazard_type, hazard_score, is_hazard = kw, 0.9, True
            break

    sentiment = "neutral"
    if any(tok in t for tok in ["damage", "flood", "struggling", "sank"]):
        sentiment = "critical"

    urgency = "high" if is_hazard and (sentiment == "critical" or any(tok in t for tok in URGENT_TOKENS)) else "low"

    return {
        "is_hazard": is_hazard,
        "hazard_type": hazard_type,
        "hazard_score": hazard_score,
        "sentiment": sentiment,
        "urgency": urgency,
    }
