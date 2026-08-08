import logging
from celery import shared_task
from donations.models import Donation, AgentRun
from agents.orchestrator import run_pipeline

logger = logging.getLogger(__name__)

@shared_task
def process_donation_task(donation_id: int):
    """
    Background task to process a donation via the LangGraph AI pipeline.
    """
    try:
        donation = Donation.objects.get(id=donation_id)
    except Donation.DoesNotExist:
        logger.error(f"Donation {donation_id} not found.")
        return
        
    logger.info(f"Starting agent pipeline for donation {donation_id}")
    
    # Create an initial agent run record
    agent_run = AgentRun.objects.create(
        donation=donation,
        status="intake",
    )
    
    try:
        donation_data = {
            "donation_id": donation.id,
            "donor_id": donation.donor.id,
            "donor_username": donation.donor.username,
            "donation_type": donation.donation_type,
            "food_name": donation.food_name,
            "description": donation.description,
            "quantity_kg": donation.quantity_kg,
            "pickup_address": donation.pickup_address,
            "storage_time_hours": donation.storage_time_hours,
            "time_since_cooking_hours": donation.time_since_cooking_hours,
            "storage_condition": donation.storage_condition,
            "food_type": donation.food_type,
            "container_type": donation.container_type,
            "moisture_type": donation.moisture_type,
            "cooking_method": donation.cooking_method,
            "texture": donation.texture,
            "smell": donation.smell,
        }
        
        final_state = run_pipeline(donation_data)
        
        # Update run record
        agent_run.status = final_state.get("status", "unknown")
        agent_run.ml_freshness_score = final_state.get("freshness_score")
        agent_run.ml_confidence = final_state.get("ml_confidence")
        agent_run.matched_ngos_count = len(final_state.get("matched_ngos", []))
        agent_run.save()
        
        # Update Donation record
        donation.freshness_score = final_state.get("freshness_score")
        donation.freshness_label = final_state.get("freshness_label")
        donation.confidence = final_state.get("ml_confidence")
        donation.shap_explanation = final_state.get("shap_explanation", [])
        
        run_status = final_state.get("status", "")
        if run_status == "complete":
            donation.status = "Matched"
        elif run_status == "failed":
            donation.status = "Pending"
            
        donation.save()
        
        logger.info(f"Finished pipeline for donation {donation_id}. Final status: {agent_run.status}")
        
    except Exception as e:
        logger.error(f"Agent pipeline failed for donation {donation_id}: {e}")
        agent_run.status = "failed"
        agent_run.save()
