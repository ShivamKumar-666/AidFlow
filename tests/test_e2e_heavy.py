import pytest
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from donations.models import Donation
from unittest.mock import patch

User = get_user_model()

@pytest.fixture
def api_client():
    return APIClient()

@pytest.mark.django_db
@patch('donations.tasks.process_donation_task.delay')
def test_medicine_donation_e2e(mock_delay, api_client, db):
    donor_user = User.objects.create_user(
        username="pharmacy_donor",
        password="password123",
        role="donor"
    )
    
    api_client.force_authenticate(user=donor_user)
    
    payload = {
        "food_name": "N/A",
        "description": "N/A",
        "quantity_kg": 0,
        "pickup_address": "Test Addr",
        "storage_time_hours": 0,
        "time_since_cooking_hours": 0,
        "donation_type": "medicine",
        "drug_name": "Paracetamol 500mg",
        "drug_type": "Painkiller",
        "months_to_expiry": 24,
        "quantity_units": 1000,
        "is_damaged": False,
        "is_refrigerated_properly": True,
    }
    
    response = api_client.post('/api/donations/create/', payload, format='json')
    
    assert response.status_code == 201
    
    # Check DB
    donation = Donation.objects.first()
    assert donation is not None
    assert donation.donation_type == "medicine"
    assert donation.drug_name == "Paracetamol 500mg"
    
    # Check that Celery task was triggered
    mock_delay.assert_called_once_with(donation.id)
