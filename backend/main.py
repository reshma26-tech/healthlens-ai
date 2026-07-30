import os
import time
import uuid

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from emergency import check_emergency
from gemini_service import analyze_claim

load_dotenv()

app = FastAPI(title="HealthLens AI API", version="1.0.0")

_origins_env = os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
)
origins = [o.strip() for o in _origins_env.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ClaimRequest(BaseModel):
    claim: str = Field(..., min_length=2, max_length=500)


class QuizAnswer(BaseModel):
    question_id: str


DAILY_QUIZ = {
    "date": time.strftime("%Y-%m-%d"),
    "question": "Does cracking your knuckles cause arthritis?",
    "options": [
        {"id": "a", "text": "Yes, it definitely causes arthritis"},
        {"id": "b", "text": "No, there's no proven link"},
        {"id": "c", "text": "Only if you do it with your left hand"},
    ],
    "correct_id": "b",
    "explanation": (
        "Multiple long-term studies, including one researcher who cracked only "
        "one hand's knuckles for over 60 years, found no meaningful link between "
        "knuckle cracking and arthritis. The sound comes from gas bubbles "
        "collapsing in joint fluid, not joint damage."
    ),
}

MYTH_LIBRARY = [
    {
        "id": "turmeric-diabetes",
        "claim": "Turmeric cures diabetes",
        "verdict": "Partially True",
        "risk_level": "Moderate",
        "tags": ["Diabetes", "Ayurveda"],
    },
    {
        "id": "papaya-dengue",
        "claim": "Papaya leaf cures dengue",
        "verdict": "Partially True",
        "risk_level": "Moderate",
        "tags": ["Dengue", "Home Remedy"],
    },
    {
        "id": "lemon-fat",
        "claim": "Lemon water burns fat",
        "verdict": "False",
        "risk_level": "Low",
        "tags": ["Weight Loss", "Detox Myths"],
    },
    {
        "id": "garlic-bp",
        "claim": "Garlic cures high blood pressure",
        "verdict": "Partially True",
        "risk_level": "Moderate",
        "tags": ["Blood Pressure", "Cardiovascular"],
    },
    {
        "id": "knuckle-arthritis",
        "claim": "Cracking knuckles causes arthritis",
        "verdict": "False",
        "risk_level": "Low",
        "tags": ["Bones & Joints"],
    },
    {
        "id": "sugar-hyper",
        "claim": "Sugar makes children hyperactive",
        "verdict": "False",
        "risk_level": "Low",
        "tags": ["Children", "Nutrition"],
    },
    {
        "id": "cold-weather-flu",
        "claim": "Cold weather alone causes the flu",
        "verdict": "False",
        "risk_level": "Low",
        "tags": ["Immunity", "Infectious Disease"],
    },
    {
        "id": "detox-tea",
        "claim": "Detox teas flush toxins from your body",
        "verdict": "False",
        "risk_level": "Moderate",
        "tags": ["Detox Myths", "Nutrition"],
    },
    {
        "id": "vitamin-c-cold",
        "claim": "Vitamin C prevents the common cold",
        "verdict": "Partially True",
        "risk_level": "Low",
        "tags": ["Immunity", "Nutrition"],
    },
    {
        "id": "8-glasses-water",
        "claim": "Everyone must drink exactly 8 glasses of water a day",
        "verdict": "Misleading",
        "risk_level": "Low",
        "tags": ["Hydration", "General Health"],
    },
]

DASHBOARD_STATS = {
    "claims_analyzed": 128430,
    "myths_debunked": 74210,
    "partially_true_found": 39880,
    "confirmed_true": 14340,
    "community_awareness_score": 71,
    "trending_categories": [
        {"label": "Diabetes & Ayurveda", "value": 34},
        {"label": "Weight Loss", "value": 27},
        {"label": "Immunity", "value": 21},
        {"label": "Cardiovascular", "value": 18},
    ],
}


@app.get("/")
def root():
    return {"status": "ok", "service": "HealthLens AI API"}


@app.get("/api/health")
def health():
    return {"status": "healthy"}


@app.post("/api/analyze")
def analyze(payload: ClaimRequest):
    claim = payload.claim.strip()
    if not claim:
        raise HTTPException(status_code=400, detail="Claim cannot be empty")

    emergency = check_emergency(claim)
    if emergency.is_emergency:
        return {
            "type": "emergency",
            "id": str(uuid.uuid4()),
            "message": (
                "This looks like it may describe a medical emergency, not a "
                "health claim to fact-check. Please contact local emergency "
                "services or a hospital immediately."
            ),
            "matched_terms": emergency.matched_terms,
            "emergency_numbers": {
                "india": "112 / 108",
                "us": "911",
                "uk": "999",
                "eu": "112",
            },
        }

    analysis = analyze_claim(claim)
    return {
        "type": "analysis",
        "id": str(uuid.uuid4()),
        "data": analysis,
    }


@app.get("/api/myths")
def get_myths():
    return {"myths": MYTH_LIBRARY}


@app.get("/api/dashboard")
def get_dashboard():
    return DASHBOARD_STATS


@app.get("/api/quiz/daily")
def get_daily_quiz():
    public_quiz = {k: v for k, v in DAILY_QUIZ.items() if k != "correct_id"}
    return public_quiz


@app.post("/api/quiz/answer/{option_id}")
def answer_quiz(option_id: str):
    correct = option_id == DAILY_QUIZ["correct_id"]
    return {
        "correct": correct,
        "correct_id": DAILY_QUIZ["correct_id"],
        "explanation": DAILY_QUIZ["explanation"],
    }
