import pytest
from django.contrib.auth import get_user_model
from donations.models import Donation, AgentRun

User = get_user_model()


@pytest.mark.django_db
class TestDonationModels:
    def test_create_donation(self):
        donor = User.objects.create(username="donor1", role="donor")
        donation = Donation.objects.create(
            donor=donor,
            food_name="Apples",
            quantity_kg=5.0,
            pickup_address="123 Main St",
            storage_time_hours=2.0,
            time_since_cooking_hours=0.0,
            donation_type="food"
        )
        assert donation.id is not None
        assert donation.status == "pending"

    def test_create_agent_run(self):
        donor = User.objects.create(username="donor1", role="donor")
        donation = Donation.objects.create(
            donor=donor,
            food_name="Apples",
            quantity_kg=5.0,
            pickup_address="123 Main St",
            storage_time_hours=2.0,
            time_since_cooking_hours=0.0
        )
        run = AgentRun.objects.create(
            donation=donation,
            status="intake"
        )
        assert run.id is not None
        assert run.status == "intake"
