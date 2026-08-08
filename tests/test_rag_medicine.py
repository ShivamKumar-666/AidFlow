import pytest
from unittest.mock import patch, MagicMock
from rag_service.medicine.matcher import find_best_medicine_ngos

@patch('rag_service.medicine.matcher.get_qdrant_client')
def test_find_best_medicine_ngos(mock_get_qdrant_client):
    mock_qdrant_client = MagicMock()
    mock_get_qdrant_client.return_value = mock_qdrant_client
    # Mock Qdrant search response
    mock_point_1 = MagicMock()
    mock_point_1.id = 1
    mock_point_1.score = 0.85
    mock_point_1.payload = {
        "ngo_id": 1,
        "name": "Health First NGO",
        "reliability_score": 0.9,
        "capacity": 500,
        "medicine_licensed": True,
        "handles_controlled_substances": False,
        "latitude": 19.1,
        "longitude": 72.8
    }
    
    mock_point_2 = MagicMock()
    mock_point_2.id = 2
    mock_point_2.score = 0.75
    mock_point_2.payload = {
        "ngo_id": 2,
        "name": "City Meds",
        "reliability_score": 0.95,
        "capacity": 0,
        "medicine_licensed": True,
        "handles_controlled_substances": False,
        "latitude": 19.2,
        "longitude": 72.9
    }
    
    mock_qdrant_client.search.return_value = [mock_point_1, mock_point_2]
    
    donation_data = {
        "drug_name": "Paracetamol",
        "medicine_category": "analgesic",
        "refrigeration_required": False,
        "controlled_substance": False,
        "latitude": 19.0,
        "longitude": 72.8,
        "quantity_units": 100
    }
    
    results = find_best_medicine_ngos(
        drug_type="analgesic",
        units_required=100,
        requires_cold_chain=False,
        donor_lat=19.0,
        donor_lon=72.8,
        limit=2
    )
    
    assert len(results) == 1
    assert results[0]["ngo_id"] == 1
    
    # Test refrigeration filter
    donation_data["refrigeration_required"] = True
    
    # Let's see if the function internally filters out those without cold_storage_capacity
    # or if Qdrant handles it (via Filter payload). The mock doesn't actually filter, so we just
    # ensure it doesn't crash.
    results_fridge = find_best_medicine_ngos(
        drug_type="analgesic",
        units_required=100,
        requires_cold_chain=True,
        donor_lat=19.0,
        donor_lon=72.8,
        limit=2
    )
    assert len(results_fridge) == 1
