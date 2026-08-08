from .state import AgentState
from ml_service.medicine.predictor import get_medicine_predictor
import logging

logger = logging.getLogger(__name__)

def verify_medicine(state: AgentState) -> AgentState:
    """
    Evaluates medicine viability using XGBoost ML model.
    Advances to Matching if Safe/Marginal, else rejects.
    """
    logger.info(f"Running ML Medicine Verification for Donation ID: {state['donation_id']}")
    
    predictor = get_medicine_predictor()
    
    # Extract ML inputs
    ml_input = {
        "months_to_expiry": float(state["ml_inputs"].get("months_to_expiry", 0)),
        "drug_type": state["ml_inputs"].get("drug_type", "Unknown"),
        "storage_condition": state["ml_inputs"].get("storage_condition", "room_temperature"),
        "is_damaged": state["ml_inputs"].get("is_damaged", False),
        "is_refrigerated_properly": state["ml_inputs"].get("is_refrigerated_properly", True),
    }

    try:
        result = predictor.predict(ml_input)
        
        # Save results back to state
        state["ml_score"] = float(result.label_id) # Just using label id as score here 0, 1, 2
        state["ml_confidence"] = float(result.confidence)
        
        # Decision logic based on label_name
        if result.label_name in ["Safe", "Marginal"]:
            logger.info(f"Medicine viable: {result.label_name} ({result.confidence*100:.1f}%)")
            state["status"] = "verified"
        else:
            logger.warning(f"Medicine rejected: {result.label_name} ({result.confidence*100:.1f}%)")
            state["status"] = "rejected"
            state["issues_found"].append(f"ML Model classified as {result.label_name}")

    except Exception as e:
        logger.error(f"Medicine ML prediction failed: {e}")
        state["status"] = "escalated"
        state["issues_found"].append(f"ML prediction error: {e}")
        
    return state
