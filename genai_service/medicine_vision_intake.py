"""
Vision Intake for Medicine — Extract donation details from a medicine photo.
Uses Groq's Llama 4 Scout vision model.
"""

import base64
import logging
from .config import VISION_MODEL, get_client

logger = logging.getLogger(__name__)

EXTRACTION_PROMPT = """Analyze this medicine photo and extract donation details as JSON.

Return ONLY a valid JSON object with these fields:
{
    "drug_name": "string - name of the medicine (e.g. 'Paracetamol 500mg')",
    "drug_type": "one of: Antibiotic, Painkiller, Vaccine, Insulin, Vitamin, Syrup, Ointment, Other",
    "months_to_expiry": number (estimate in months from today until expiration date visible. If unsure, use -1),
    "is_damaged": boolean (true if packaging looks damaged, false otherwise),
    "is_refrigerated_properly": boolean (true if it appears to require cold chain and is stored properly, otherwise true),
    "quantity_units": number (estimate of pills/bottles),
    "confidence": number between 0.0 and 1.0
}

Rules:
- If expiration date is clearly visible, calculate months_to_expiry from today. If not visible, set to -1.
- Focus on what you CAN see — don't guess wildly.
- Return ONLY the JSON object, no explanation text."""

def extract_medicine_from_image(image_bytes: bytes, filename: str = "") -> dict:
    client = get_client()

    ext = filename.lower().rsplit(".", 1)[-1] if "." in filename else "jpeg"
    mime_map = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp"}
    mime_type = mime_map.get(ext, "image/jpeg")

    b64_image = base64.b64encode(image_bytes).decode("utf-8")
    data_url = f"data:{mime_type};base64,{b64_image}"

    try:
        response = client.chat.completions.create(
            model=VISION_MODEL,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": EXTRACTION_PROMPT},
                        {
                            "type": "image_url",
                            "image_url": {"url": data_url},
                        },
                    ],
                }
            ],
            temperature=0.1,
            max_tokens=512,
            response_format={"type": "json_object"},
        )

        import json
        result = json.loads(response.choices[0].message.content)
        return _validate_result(result)

    except Exception as e:
        logger.error(f"Medicine vision extraction failed: {e}")
        error_message = str(e)
        if "model_decommissioned" in error_message or "model_not_found" in error_message:
            error_message = "OCR is temporarily unavailable due to AI provider changes. Please fill out the form manually."
        return {
            "success": False,
            "error": error_message,
            "confidence": 0.0,
        }

def _validate_result(result: dict) -> dict:
    valid_drug_types = ["Antibiotic", "Painkiller", "Vaccine", "Insulin", "Vitamin", "Syrup", "Ointment", "Other"]
    
    if result.get("drug_type") not in valid_drug_types:
        result["drug_type"] = "Other"
        
    result["months_to_expiry"] = float(result.get("months_to_expiry", -1))
    result["is_damaged"] = bool(result.get("is_damaged", False))
    result["is_refrigerated_properly"] = bool(result.get("is_refrigerated_properly", True))
    result["quantity_units"] = int(result.get("quantity_units", 1))
    result["confidence"] = max(0.0, min(1.0, float(result.get("confidence", 0.5))))
    
    result["success"] = True
    return result
