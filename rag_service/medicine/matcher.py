import logging
from typing import List, Dict, Any
from qdrant_client.models import Filter, FieldCondition, MatchValue
from .ngo_embeddings import get_qdrant_client, get_embedding_model, COLLECTION_NAME
import math

logger = logging.getLogger(__name__)

def haversine_distance(lat1, lon1, lat2, lon2):
    """Calculate distance in km between two points."""
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat/2) * math.sin(dlat/2) + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon/2) * math.sin(dlon/2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    return R * c

def find_best_medicine_ngos(drug_type: str, units_required: int, requires_cold_chain: bool, donor_lat: float, donor_lon: float, limit: int = 3) -> List[Dict[str, Any]]:
    client = get_qdrant_client()
    model = get_embedding_model()
    
    # We embed the drug_type to find semantically matching NGOs (e.g. "Vaccines")
    query_vector = model.encode(f"Accepts {drug_type}").tolist()
    
    # Must accept medicine
    conditions = [
        FieldCondition(key="accepts_medicine", match=MatchValue(value=True))
    ]
    
    # If medicine requires cold chain, NGO must have cold chain
    if requires_cold_chain:
        conditions.append(FieldCondition(key="requires_cold_chain", match=MatchValue(value=True)))
        
    query_filter = Filter(must=conditions)
    
    results = client.search(
        collection_name=COLLECTION_NAME,
        query_vector=query_vector,
        query_filter=query_filter,
        limit=20 # Get top 20 semantic matches, then filter by capacity and distance locally
    )
    
    candidates = []
    for hit in results:
        payload = hit.payload
        capacity = payload.get("capacity", 0)
        
        # Hard capacity filter
        if capacity < units_required:
            continue
            
        ngo_lat = payload.get("latitude")
        ngo_lon = payload.get("longitude")
        
        dist = 9999
        if ngo_lat and ngo_lon and donor_lat and donor_lon:
            dist = haversine_distance(donor_lat, donor_lon, ngo_lat, ngo_lon)
            
        candidates.append({
            "ngo_id": hit.id,
            "similarity_score": hit.score,
            "distance_km": dist,
            "payload": payload
        })
        
    # Sort by a combination of distance and similarity
    # We'll heavily penalize distance
    candidates.sort(key=lambda x: x["distance_km"] - (x["similarity_score"] * 10))
    
    return candidates[:limit]
