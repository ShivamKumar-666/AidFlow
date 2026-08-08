import logging
from qdrant_client import QdrantClient
from qdrant_client.models import PointStruct, Distance, VectorParams
from sentence_transformers import SentenceTransformer

logger = logging.getLogger(__name__)

COLLECTION_NAME = "medicine_ngo_profiles"
EMBEDDING_MODEL = "all-MiniLM-L6-v2"

_client = None
_model = None


def get_qdrant_client():
    global _client
    if _client is None:
        _client = QdrantClient(path="qdrant_data")
        # Ensure collection exists
        try:
            _client.get_collection(COLLECTION_NAME)
        except Exception:
            _client.create_collection(
                collection_name=COLLECTION_NAME,
                vectors_config=VectorParams(size=384, distance=Distance.COSINE)
            )
    return _client


def get_embedding_model():
    global _model
    if _model is None:
        _model = SentenceTransformer(EMBEDDING_MODEL)
    return _model


def upsert_ngo_profile(
        ngo_id: int,
        capability_text: str,
        accepts_medicine: bool,
        requires_cold_chain: bool,
        capacity: int,
        latitude: float,
        longitude: float):
    client = get_qdrant_client()
    model = get_embedding_model()

    vector = model.encode(capability_text).tolist()

    payload = {
        "ngo_id": ngo_id,
        "accepts_medicine": accepts_medicine,
        "requires_cold_chain": requires_cold_chain,
        "capacity": capacity,
        "latitude": latitude,
        "longitude": longitude,
        "capability_text": capability_text
    }

    point = PointStruct(id=ngo_id, vector=vector, payload=payload)
    client.upsert(collection_name=COLLECTION_NAME, points=[point])
    logger.info(f"Upserted NGO {ngo_id} into {COLLECTION_NAME}")


def remove_ngo_profile(ngo_id: int):
    client = get_qdrant_client()
    client.delete(collection_name=COLLECTION_NAME, points_selector=[ngo_id])
