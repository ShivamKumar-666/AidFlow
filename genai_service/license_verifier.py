"""
License Verifier -- uses Groq Llama-4 Scout vision to scan medical licenses.
Returns structured verification data extracted from the image.
"""

import base64
import json
import logging
import re

logger = logging.getLogger(__name__)

LICENSE_SCAN_PROMPT = """You are a medical license verification system for AidFlow, a food and medicine redistribution platform in India.

Analyze this image and determine if it is a legitimate medical/pharmacy license, drug license, or registration certificate.

Return ONLY a valid JSON object with these exact fields:
{
    "is_valid_license": true or false,
    "confidence": 0.0 to 1.0,
    "license_number": "string or empty string if not found",
    "issuing_authority": "string or empty string",
    "registered_name": "string or empty string",
    "expiry_date": "string or empty string",
    "license_type": "string",
    "rejection_reason": "string or empty string",
    "flags": ["array of strings"]
}

Rules:
- Accept: Drug licenses, pharmacy registration, CDSCO approvals, state pharmacy council registrations, hospital/clinic registration documents
- Reject: General business registrations, GST certificates, personal ID cards, random photos
- If the image is blurry or illegible, set is_valid_license to false and add low_resolution to flags
- Return ONLY the JSON object, no explanation text"""


def verify_license_image(image_bytes: bytes) -> dict:
    """
    Scan a medical license image using Groq Llama-4 Scout vision.
    Falls back gracefully if GROQ_API_KEY is not configured.
    """
    try:
        from genai_service.config import VISION_MODEL, get_client

        client = get_client()
        image_b64 = base64.b64encode(image_bytes).decode("utf-8")

        response = client.chat.completions.create(
            model=VISION_MODEL,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image_url",
                            "image_url": {"url": f"data:image/jpeg;base64,{image_b64}"},
                        },
                        {"type": "text", "text": LICENSE_SCAN_PROMPT},
                    ],
                }
            ],
            temperature=0.1,
            max_tokens=512,
        )

        raw = response.choices[0].message.content.strip()
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)

        result = json.loads(raw)
        result["scan_method"] = "groq_vision"
        logger.info(
            f"License scan: valid={result.get('is_valid_license')}, "
            f"confidence={result.get('confidence')}, number={result.get('license_number')}"
        )
        return result

    except ValueError as e:
        logger.warning(f"GROQ not configured, flagging for manual review: {e}")
        return {
            "is_valid_license": None,
            "confidence": 0.0,
            "license_number": "",
            "issuing_authority": "",
            "registered_name": "",
            "expiry_date": "",
            "license_type": "unknown",
            "rejection_reason": "",
            "flags": ["pending_manual_review"],
            "scan_method": "manual_fallback",
        }

    except Exception as e:
        logger.error(f"License scan failed (Groq API error): {e}")
        # Fall back to manual review if Groq vision models are unavailable
        return {
            "is_valid_license": None,
            "confidence": 0.0,
            "license_number": "",
            "issuing_authority": "",
            "registered_name": "",
            "expiry_date": "",
            "license_type": "unknown",
            "rejection_reason": "",
            "flags": ["api_error", "pending_manual_review"],
            "scan_method": "manual_fallback",
        }
