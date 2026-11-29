import base64
from typing import Dict, Any
from app.config import settings

class VisionService:
    @staticmethod
    async def analyze_camera_frame(image_base64: str, prompt_context: str = "") -> Dict[str, Any]:
        """
        Analyzes a user-consented camera snapshot using Gemini Vision when GEMINI_API_KEY is configured.
        Returns factual visual observations (e.g., environment lighting, visible hand gesture, surroundings)
        without making unverified safety guarantees.
        """
        if not settings.GEMINI_API_KEY:
            return {
                "analyzed": False,
                "provider": "unconfigured",
                "observation": (
                    "GEMINI_API_KEY is not configured in saferoute-backend/.env. "
                    "Add your free Google AI Studio GEMINI_API_KEY to enable live camera frame analysis."
                ),
                "gesture_detected": None,
            }

        try:
            from google import genai
            from google.genai import types

            # Strip data URL prefix if present
            if "," in image_base64:
                image_base64 = image_base64.split(",", 1)[1]

            image_bytes = base64.b64decode(image_base64)
            client = genai.Client(api_key=settings.GEMINI_API_KEY)

            instruction = (
                "You are Sathi, an emergency safety assistant. Describe ONLY what is factually visible "
                "in this user-consented camera frame in 2-3 concise sentences: "
                "1) Environment & lighting (e.g., dark street, indoor room, vehicle, daylight). "
                "2) Whether a hand distress gesture (such as 1 finger raised, palm signal, or wave) is visible. "
                "3) Any clearly visible landmarks or crowd presence. "
                "Do not guess identity or claim facts not visible in the image."
            )
            if prompt_context:
                instruction += f" User question/context: {prompt_context}"

            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=[
                    types.Part.from_bytes(data=image_bytes, mime_type="image/jpeg"),
                    instruction,
                ],
            )
            text = (response.text or "").strip()
            gesture = "POSSIBLE_HAND_SIGNAL" if any(
                k in text.lower() for k in ["finger", "hand", "gesture", "palm", "signal"]
            ) else None

            return {
                "analyzed": True,
                "provider": settings.GEMINI_MODEL,
                "observation": text or "Frame captured; no distinct details returned.",
                "gesture_detected": gesture,
            }
        except Exception as exc:
            return {
                "analyzed": False,
                "provider": settings.GEMINI_MODEL,
                "observation": f"Gemini Vision call failed: {str(exc)}",
                "gesture_detected": None,
            }
