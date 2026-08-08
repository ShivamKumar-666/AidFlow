import logging
import shap
import pandas as pd
from typing import Dict, List, Any
from .predictor import get_medicine_predictor

logger = logging.getLogger(__name__)

class MedicineExplainer:
    def __init__(self):
        self.predictor = get_medicine_predictor()
        self.explainer = None
        self._init_shap()

    def _init_shap(self):
        if not self.predictor.is_loaded():
            logger.warning("Predictor not loaded, SHAP cannot initialize.")
            return
            
        try:
            # TreeExplainer is fast and accurate for XGBoost
            self.explainer = shap.TreeExplainer(self.predictor.model)
        except Exception as e:
            logger.error(f"Failed to initialize SHAP TreeExplainer: {e}")

    def explain(self, input_data: Dict[str, Any], top_n: int = 3) -> List[Dict[str, Any]]:
        """
        Generate SHAP explanation for the input data.
        Returns top N features contributing to the prediction.
        """
        if not self.explainer:
            logger.warning("SHAP explainer not initialized.")
            return []

        try:
            # Build features for prediction
            df_features = self.predictor.feature_builder.build_features(input_data)
            
            # Predict to know which class we are explaining
            probas = self.predictor.model.predict_proba(df_features)[0]
            pred_class = int(probas.argmax())
            
            # Get SHAP values
            shap_values = self.explainer.shap_values(df_features)
            
            # For multi-class, shap_values is a list of arrays (one per class)
            # We want to explain the predicted class
            if isinstance(shap_values, list):
                class_shap_values = shap_values[pred_class][0]
            elif len(shap_values.shape) == 3:
                # newer shap versions might return shape (samples, features, classes)
                class_shap_values = shap_values[0, :, pred_class]
            else:
                class_shap_values = shap_values[0]
                
            feature_names = df_features.columns.tolist()
            
            # Combine into list of dicts
            contributions = []
            for i, feat_name in enumerate(feature_names):
                val = class_shap_values[i]
                contributions.append({
                    "feature": feat_name,
                    "value": float(df_features.iloc[0, i]),
                    "contribution": float(val),
                    "impact": "positive" if val > 0 else "negative"
                })
                
            # Sort by absolute contribution magnitude
            contributions.sort(key=lambda x: abs(x["contribution"]), reverse=True)
            
            return contributions[:top_n]
            
        except Exception as e:
            logger.error(f"Failed to generate SHAP explanation: {e}")
            return []

_explainer_instance = None

def get_medicine_explainer() -> MedicineExplainer:
    global _explainer_instance
    if _explainer_instance is None:
        _explainer_instance = MedicineExplainer()
    return _explainer_instance
