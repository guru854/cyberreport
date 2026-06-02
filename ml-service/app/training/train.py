# ============================================================
# app/training/train.py — Model Training Pipeline
# Generates synthetic training data from NCRB patterns
# and trains a Random Forest classifier
# ============================================================
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score
import joblib
import json
import os
from pathlib import Path
from datetime import datetime, timedelta
import random

MODELS_DIR = Path(__file__).parent.parent.parent / "models"
MODELS_DIR.mkdir(exist_ok=True)

def generate_training_data(n_samples: int = 50000) -> pd.DataFrame:
    """
    Generate synthetic but realistic training data based on NCRB patterns.
    Each sample represents a zone-time observation with a risk label.
    
    Features:
        hour_of_day, day_of_week, month, is_weekend,
        historical_count, recent_density,
        latitude_norm, longitude_norm, timeframe_multiplier
    
    Labels: 0=LOW, 1=MEDIUM, 2=HIGH, 3=CRITICAL
    """
    random.seed(42)
    np.random.seed(42)
    
    print(f"  Generating {n_samples} training samples...")
    
    data = []
    base_date = datetime(2024, 1, 1)
    
    for _ in range(n_samples):
        # Random timestamp
        days_offset = random.randint(0, 365*5)
        dt = base_date + timedelta(days=days_offset, hours=random.randint(0, 23))
        
        hour = dt.hour
        dow = dt.weekday()
        month = dt.month
        is_weekend = 1 if dow >= 5 else 0
        
        # Zone characteristics (varied across India)
        lat_norm = random.uniform(0.0, 1.0)
        lng_norm = random.uniform(0.0, 1.0)
        
        # Historical count: heavy-tailed distribution (few high-crime zones)
        if random.random() < 0.1:  # 10% are high-crime zones
            hist_count = random.randint(200, 1000)
        elif random.random() < 0.3:
            hist_count = random.randint(50, 200)
        else:
            hist_count = random.randint(0, 50)
        
        recent_density = max(0, int(hist_count * 0.08 + random.gauss(0, 3)))
        timeframe_mult = random.choice([1.0, 1.8, 2.5])
        
        # Compute risk label using domain rules
        base_risk = (hist_count / 1000) * 0.4 + (recent_density / 100) * 0.3
        
        # Hour bonus
        if 22 <= hour or hour <= 3:
            base_risk += 0.25
        elif 17 <= hour <= 20:
            base_risk += 0.15
        elif 7 <= hour <= 9:
            base_risk += 0.05
        
        # Weekend bonus
        if is_weekend:
            base_risk += 0.05
        
        # Summer months (April-June) — higher outdoor crime
        if month in [4, 5, 6]:
            base_risk += 0.05
        
        # Add noise
        base_risk += random.gauss(0, 0.08)
        base_risk = max(0.0, min(1.0, base_risk))
        
        # Discretize to 4 classes
        if base_risk >= 0.75:
            label = 3  # CRITICAL
        elif base_risk >= 0.50:
            label = 2  # HIGH
        elif base_risk >= 0.25:
            label = 1  # MEDIUM
        else:
            label = 0  # LOW
        
        data.append({
            "hour_of_day": hour,
            "day_of_week": dow,
            "month": month,
            "is_weekend": is_weekend,
            "historical_count": hist_count,
            "recent_density": recent_density,
            "latitude_norm": round(lat_norm, 6),
            "longitude_norm": round(lng_norm, 6),
            "timeframe_multiplier": timeframe_mult,
            "label": label,
        })
    
    df = pd.DataFrame(data)
    print(f"  Label distribution: {df['label'].value_counts().to_dict()}")
    return df


def train_model():
    """Full training pipeline."""
    print("\n🤖 ShieldPulse ML Training Pipeline")
    print("=" * 50)
    
    # 1. Generate data
    print("\n📊 Step 1: Generating training data...")
    df = generate_training_data(50000)
    
    feature_cols = [
        "hour_of_day", "day_of_week", "month", "is_weekend",
        "historical_count", "recent_density",
        "latitude_norm", "longitude_norm", "timeframe_multiplier"
    ]
    
    X = df[feature_cols].values
    y = df["label"].values
    
    # 2. Split
    print("\n✂️  Step 2: Train/validation split (80/20)...")
    X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # 3. Scale
    print("\n📐 Step 3: Feature scaling...")
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_val_scaled = scaler.transform(X_val)
    
    # 4. Train Random Forest (primary model)
    print("\n🌲 Step 4: Training Random Forest classifier...")
    rf_model = RandomForestClassifier(
        n_estimators=150,
        max_depth=12,
        min_samples_split=10,
        min_samples_leaf=5,
        class_weight="balanced",  # Handle class imbalance
        random_state=42,
        n_jobs=-1,
    )
    rf_model.fit(X_train_scaled, y_train)
    
    # 5. Evaluate
    print("\n📈 Step 5: Evaluation...")
    y_pred = rf_model.predict(X_val_scaled)
    y_proba = rf_model.predict_proba(X_val_scaled)
    
    print("\n  Classification Report:")
    print(classification_report(y_val, y_pred, target_names=["LOW", "MEDIUM", "HIGH", "CRITICAL"]))
    
    # Calculate AUC-ROC (one-vs-rest for multiclass)
    try:
        auc = roc_auc_score(y_val, y_proba, multi_class="ovr", average="macro")
        print(f"  AUC-ROC (macro): {auc:.4f}")
    except Exception:
        pass
    
    # Feature importance
    print("\n  Feature Importances:")
    for name, imp in sorted(zip(feature_cols, rf_model.feature_importances_), key=lambda x: -x[1]):
        print(f"    {name:30s}: {imp:.4f}")
    
    # 6. Save artifacts
    print("\n💾 Step 6: Saving model artifacts...")
    joblib.dump(rf_model, MODELS_DIR / "crime_risk_model.joblib")
    joblib.dump(scaler, MODELS_DIR / "scaler.joblib")
    
    metadata = {
        "model_type": "RandomForestClassifier",
        "version": "rf-v1.0",
        "trained_at": datetime.utcnow().isoformat(),
        "n_samples": len(df),
        "features": feature_cols,
        "classes": ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
        "feature_importances": dict(zip(feature_cols, rf_model.feature_importances_.tolist())),
    }
    with open(MODELS_DIR / "metadata.json", "w") as f:
        json.dump(metadata, f, indent=2)
    
    print(f"\n✅ Model saved to {MODELS_DIR}")
    print("   Files: crime_risk_model.joblib, scaler.joblib, metadata.json\n")
    
    return rf_model, scaler, metadata


if __name__ == "__main__":
    train_model()
