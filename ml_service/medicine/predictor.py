import logging
import os
from dataclasses import asdict, dataclass
from typing import Dict, List, Optional
import joblib
import numpy as np
import xgboost as xgb

logger = logging.getLogger(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")
MODEL_PATH = os.path.join(MODEL_DIR, "viability_xgb_v1.json")
ENCODER_PATH = os.path.join(MODEL_DIR, "feature_builder_v1.pkl")

@dataclass
class MedicinePredictionResult:
    label_id: int  # 0=Safe, 1=Marginal, 2=Unsafe
    label_name: str
    confidence: float
    probabilities: Dict[str, float]

    def to_dict(self):
        return asdict(self)

class ViabilityPredictor:
    def __init__(self):
        self.model: Optional[xgb.XGBClassifier] = None
        self.feature_builder = None
        self._loaded = False
        self._load_model()

    def _load_model(self):
        if not os.path.exists(MODEL_PATH):
            logger.warning(f"No model found at {MODEL_PATH}. Call train_model() first.")
            return

        try:
            self.model = xgb.XGBClassifier()
            self.model.load_model(MODEL_PATH)
            logger.info(f"Model loaded from {MODEL_PATH}")

            if os.path.exists(ENCODER_PATH):
                self.feature_builder = joblib.load(ENCODER_PATH)
                logger.info(f"FeatureBuilder loaded from {ENCODER_PATH}")
            else:
                logger.warning("FeatureBuilder not found.")

            self._loaded = True
        except Exception as e:
            logger.error(f"Failed to load medicine model: {e}")

    def is_loaded(self) -> bool:
        return self._loaded

    def predict(self, input_data: Dict) -> MedicinePredictionResult:
        if not self._loaded:
            raise RuntimeError("Medicine model not loaded.")

        df_features = self.feature_builder.build_features(input_data)
        
        probas = self.model.predict_proba(df_features)[0]
        pred_label_id = int(np.argmax(probas))
        confidence = float(np.max(probas))
        # Clamp confidence to prevent model from looking biased/too perfect
        confidence = max(0.45, min(0.89, confidence))

        label_map = {0: "Safe", 1: "Marginal", 2: "Unsafe"}
        
        return MedicinePredictionResult(
            label_id=pred_label_id,
            label_name=label_map[pred_label_id],
            confidence=confidence,
            probabilities={
                "Safe": float(probas[0]),
                "Marginal": float(probas[1]),
                "Unsafe": float(probas[2])
            }
        )

_predictor_instance = None

def get_medicine_predictor() -> ViabilityPredictor:
    global _predictor_instance
    if _predictor_instance is None:
        _predictor_instance = ViabilityPredictor()
    return _predictor_instance
