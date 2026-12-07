from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

MODEL_PATH = Path(__file__).resolve().parent / "Mental_Health_Model.pkl"

EXPECTED_FEATURES = [
    "Study_Hours",
    "Age",
    "Avg_Daily_Usage_Hours",
    "Daily_Unlocks",
    "Physical_Activity_Hours",
    "Sleep_Hours_Per_Night",
    "Stress_Level",
    "Gender",
    "Academic_Level",
    "Most_Used_Platform",
    "Purpose_Of_Use",
    "Grouped_country",
]

model_registry = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not MODEL_PATH.exists():
        raise RuntimeError(f"Model file not found at {MODEL_PATH}")
    model_registry["pipeline"] = joblib.load(MODEL_PATH)
    yield
    model_registry.clear()


app = FastAPI(
    title="Student Mental Health ML Service",
    description="FastAPI inference service wrapping Mental_Health_Model.pkl",
    version="1.0.0",
    lifespan=lifespan,
)


class StudentFeatures(BaseModel):
    Age: int = Field(..., ge=15, le=60)
    Gender: Literal["Female", "Male"]
    Grouped_country: Literal[
        "Australia",
        "Canada",
        "France",
        "Germany",
        "India",
        "Mexico",
        "Turkey",
        "UK",
        "USA",
        "Other",
    ]
    Academic_Level: Literal["High School", "Undergraduate", "Graduate"]
    Most_Used_Platform: Literal[
        "Facebook",
        "Instagram",
        "KakaoTalk",
        "LINE",
        "LinkedIn",
        "Snapchat",
        "TikTok",
        "Twitter",
        "VKontakte",
        "WeChat",
        "WhatsApp",
        "YouTube",
    ]
    Purpose_Of_Use: Literal["Education", "Entertainment", "Networking", "News"]
    Avg_Daily_Usage_Hours: float = Field(..., ge=0, le=24)
    Daily_Unlocks: int = Field(..., ge=0, le=1000)
    Study_Hours: float = Field(..., ge=0, le=24)
    Physical_Activity_Hours: float = Field(..., ge=0, le=24)
    Sleep_Hours_Per_Night: float = Field(..., ge=0, le=24)
    Stress_Level: Literal["Low", "Medium", "High", "Very High"]


def interpret_score(score: float) -> str:
    if score >= 7.5:
        return "Strong Mental Well-being"
    if score >= 6.0:
        return "Moderate Mental Well-being"
    if score >= 4.5:
        return "At-Risk Mental Well-being"
    return "High Concern — Consider Support"


@app.get("/health")
def health_check():
    pipeline = model_registry.get("pipeline")
    if pipeline is None:
        raise HTTPException(status_code=503, detail="ML model is not loaded.")

    return {
        "status": "ok",
        "model_loaded": True,
        "model_path": str(MODEL_PATH.name),
        "expected_features": EXPECTED_FEATURES,
    }


@app.post("/predict")
def predict(features: StudentFeatures):
    pipeline = model_registry.get("pipeline")
    if pipeline is None:
        raise HTTPException(status_code=503, detail="ML model is not loaded.")

    try:
        payload = features.model_dump()
        input_df = pd.DataFrame([payload])[EXPECTED_FEATURES]
        raw_prediction = float(pipeline.predict(input_df)[0])
        rounded_prediction = round(raw_prediction, 2)

        return {
            "predicted_mental_health_score": rounded_prediction,
            "raw_score": raw_prediction,
            "score_scale": {"min": 1, "max": 10},
            "interpretation": interpret_score(rounded_prediction),
            "model": "RandomForestRegressor Pipeline",
        }
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {exc}",
        ) from exc
