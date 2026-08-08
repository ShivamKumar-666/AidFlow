import pytest
from unittest.mock import patch, MagicMock

import numpy as np

@pytest.fixture
def mock_xgb_model():
    mock = MagicMock()
    mock.predict.return_value = np.array([0]) # 0 = Safe
    mock.predict_proba.return_value = np.array([[0.85, 0.1, 0.05]])
    return mock

@patch('xgboost.XGBClassifier')
def test_ml_medicine_predictor(mock_xgb_class, mock_xgb_model):
    mock_xgb_class.return_value = mock_xgb_model
    from ml_service.medicine.predictor import get_medicine_predictor
    
    predictor = get_medicine_predictor()
    
    ml_input = {
        "medicine_category": "analgesic",
        "refrigeration_required": False,
        "days_to_expiry": 300,
        "batch_age_days": 60,
        "storage_temp_avg": 25.0,
        "temp_variance": 2.0,
        "cold_chain_breaks": 0,
        "humidity_pct": 50.0,
        "transport_hours": 12.0,
        "packaging_integrity": True
    }
    
    result = predictor.predict(ml_input)
    assert result.label_id == 0
    assert result.label_name == "Safe"
    assert result.confidence == 0.85

@patch('shap.TreeExplainer')
def test_ml_medicine_explainer(mock_explainer_class):
    mock_explainer = MagicMock()
    mock_explainer.shap_values.return_value = [np.zeros((1, 20))] * 3
    mock_explainer.expected_value = [0.1, 0.5, 0.4]
    mock_explainer_class.return_value = mock_explainer
    
    from ml_service.medicine.explainer import get_medicine_explainer
    explainer = get_medicine_explainer()
    
    ml_input = {
        "medicine_category": "analgesic",
        "refrigeration_required": False,
        "days_to_expiry": 300,
        "batch_age_days": 60,
        "storage_temp_avg": 25.0,
        "temp_variance": 2.0,
        "cold_chain_breaks": 0,
        "humidity_pct": 50.0,
        "transport_hours": 12.0,
        "packaging_integrity": True
    }
    
    shap_features = explainer.explain(ml_input, top_n=3)
    assert len(shap_features) <= 3
    assert "feature" in shap_features[0]
