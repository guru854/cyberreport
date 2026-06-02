# ============================================================
# app/pipeline/features.py — Feature Engineering Pipeline
# ============================================================
from datetime import datetime
import numpy as np

class FeatureEngineer:
    """Transforms raw zone data into ML-ready feature vectors."""

    # India geographic bounds for normalization
    LAT_MIN, LAT_MAX = 8.0, 37.0
    LNG_MIN, LNG_MAX = 68.0, 98.0

    TIMEFRAME_MULTIPLIERS = {"24H": 1.0, "7D": 1.8, "30D": 2.5}

    def build_features(
        self,
        zone_id: str,
        latitude: float,
        longitude: float,
        state: str,
        historical_count: int,
        hour_of_day: int,
        timeframe: str = "24H",
    ) -> dict:
        now = datetime.utcnow()
        
        # Normalize geographic coordinates to [0, 1]
        lat_norm = (latitude - self.LAT_MIN) / (self.LAT_MAX - self.LAT_MIN)
        lng_norm = (longitude - self.LNG_MIN) / (self.LNG_MAX - self.LNG_MIN)
        
        # Recent density approximation (fraction of historical incidents in last 30d)
        # In production this would query the DB via Redis/cache
        recent_density = max(0, int(historical_count * 0.08))  # ~8% in last 30 days
        
        return {
            "hour_of_day": hour_of_day,
            "day_of_week": now.weekday(),
            "month": now.month,
            "is_weekend": 1 if now.weekday() >= 5 else 0,
            "historical_count": historical_count,
            "recent_density": recent_density,
            "latitude_norm": round(lat_norm, 6),
            "longitude_norm": round(lng_norm, 6),
            "timeframe_multiplier": self.TIMEFRAME_MULTIPLIERS.get(timeframe, 1.0),
        }
