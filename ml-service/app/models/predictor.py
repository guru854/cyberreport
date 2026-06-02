# ============================================================
# app/models/predictor.py — Random Forest Crime Risk Model
# ============================================================
import numpy as np
import joblib
import os
from pathlib import Path
from datetime import datetime

MODEL_PATH = Path(__file__).parent.parent.parent / "models" / "crime_risk_model.joblib"
SCALER_PATH = Path(__file__).parent.parent.parent / "models" / "scaler.joblib"
METADATA_PATH = Path(__file__).parent.parent.parent / "models" / "metadata.json"

RISK_LEVELS = {
    0: "LOW",
    1: "MEDIUM",
    2: "HIGH",
    3: "CRITICAL",
}

FEATURE_NAMES = [
    "hour_of_day", "day_of_week", "month", "is_weekend",
    "historical_count", "recent_density",
    "latitude_norm", "longitude_norm", "timeframe_multiplier"
]

class CrimeRiskPredictor:
    def __init__(self):
        self._model = None
        self._scaler = None
        self._version = "heuristic-v1.0"
        self._load()

    def _load(self):
        """Load model if it exists, otherwise use heuristic fallback."""
        try:
            if MODEL_PATH.exists() and SCALER_PATH.exists():
                self._model = joblib.load(MODEL_PATH)
                self._scaler = joblib.load(SCALER_PATH)
                self._version = "rf-v1.0"
                print(f"✅ ML Model loaded: {MODEL_PATH}")
            else:
                print("⚠️  No trained model found. Using heuristic fallback.")
                print(f"   Run: python -m app.training.train to train the model")
        except Exception as e:
            print(f"⚠️  Model load failed: {e}. Using heuristic fallback.")

    def is_loaded(self) -> bool:
        return self._model is not None

    def get_version(self) -> str:
        return self._version

    def predict(self, features: dict) -> dict:
        """
        Predict crime risk for an area using extracted features.
        Falls back to heuristic if model is not trained.
        """
        if self._model is not None:
            return self._predict_with_model(features)
        else:
            return self._predict_heuristic(features)

    def _predict_with_model(self, features: dict) -> dict:
        """Use trained Random Forest model for prediction."""
        # Build feature vector
        X = np.array([[
            features.get("hour_of_day", 12),
            features.get("day_of_week", 3),
            features.get("month", 6),
            features.get("is_weekend", 0),
            min(features.get("historical_count", 0), 1000),
            min(features.get("recent_density", 0), 100),
            features.get("latitude_norm", 0.5),
            features.get("longitude_norm", 0.5),
            features.get("timeframe_multiplier", 1.0),
        ]])

        if self._scaler:
            X_scaled = self._scaler.transform(X)
        else:
            X_scaled = X

        # Get probabilities for each class [LOW, MEDIUM, HIGH, CRITICAL]
        probas = self._model.predict_proba(X_scaled)[0]
        predicted_class = np.argmax(probas)
        risk_score = float(probas[2] + probas[3])  # P(HIGH) + P(CRITICAL)
        confidence = float(np.max(probas))

        # Feature importance
        if hasattr(self._model, 'feature_importances_'):
            importances = self._model.feature_importances_
            factors = sorted(
                [{"factor": FEATURE_NAMES[i], "importance": round(float(importances[i]), 4)} for i in range(len(FEATURE_NAMES))],
                key=lambda x: x["importance"],
                reverse=True
            )[:5]
        else:
            factors = self._default_factors()

        return {
            "risk_score": round(risk_score, 4),
            "risk_level": RISK_LEVELS[min(predicted_class, 3)],
            "confidence": round(confidence, 4),
            "contributing_factors": factors,
            "model_version": self._version,
        }

    def _predict_heuristic(self, features: dict) -> dict:
        """
        Heuristic fallback when no trained model is available.
        Uses simple weighted scoring based on historical patterns.
        """
        historical = min(features.get("historical_count", 0), 1000)
        recent = min(features.get("recent_density", 0), 100)
        hour = features.get("hour_of_day", 12)
        timeframe = features.get("timeframe_multiplier", 1.0)

        # Peak crime hours: late night (22-3) and evening (17-20)
        hour_score = 0.0
        if 22 <= hour or hour <= 3:
            hour_score = 0.30
        elif 17 <= hour <= 20:
            hour_score = 0.20
        elif 7 <= hour <= 9:
            hour_score = 0.10

        historical_score = min(historical / 500, 0.40)
        recent_score = min(recent / 50, 0.30)

        base_score = (historical_score + recent_score + hour_score) * timeframe
        risk_score = min(max(base_score, 0.05), 0.95)

        if risk_score >= 0.75:
            risk_level = "CRITICAL"
        elif risk_score >= 0.50:
            risk_level = "HIGH"
        elif risk_score >= 0.25:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"

        return {
            "risk_score": round(risk_score, 4),
            "risk_level": risk_level,
            "confidence": 0.62,  # Lower confidence for heuristic
            "contributing_factors": self._default_factors(),
            "model_version": "heuristic-v1.0",
        }

    def _default_factors(self):
        return [
            {"factor": "historical_incident_density", "importance": 0.38},
            {"factor": "hour_of_day_pattern", "importance": 0.24},
            {"factor": "recent_incident_density", "importance": 0.20},
            {"factor": "geographic_zone_profile", "importance": 0.12},
            {"factor": "temporal_seasonality", "importance": 0.06},
        ]
