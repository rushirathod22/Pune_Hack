import html
import re
from urllib.parse import quote_plus
from typing import Dict, Any, Optional
import httpx
from app.config import settings

class TwilioService:
    @staticmethod
    def is_configured() -> bool:
        return bool(
            settings.TWILIO_ACCOUNT_SID
            and settings.TWILIO_AUTH_TOKEN
            and settings.TWILIO_FROM_NUMBER
        )

    @staticmethod
    def normalize_phone(phone: str) -> str:
        digits = re.sub(r"[^0-9+]", "", phone.strip())
        if not digits.startswith("+"):
            if len(digits) == 10:
                return f"+91{digits}"
            return f"+{digits}"
        return digits

    @staticmethod
    async def place_emergency_voice_call(
        to_phone: str,
        spoken_message: str,
    ) -> Dict[str, Any]:
        """
        Places a real outbound voice call via Twilio REST API using TwiML <Say>.
        If Twilio credentials are not configured, returns an explicit unconfigured/simulation notice.
        Never pretends a call succeeded if Twilio rejects the request.
        """
        normalized_to = TwilioService.normalize_phone(to_phone)

        if not TwilioService.is_configured():
            return {
                "success": False,
                "mode": "UNCONFIGURED",
                "to": normalized_to,
                "call_sid": None,
                "status": "NOT_CONFIGURED",
                "error": (
                    "Twilio credentials (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER) "
                    "are not configured in saferoute-backend/.env."
                ),
            }

        safe_text = html.escape(spoken_message)
        twiml = (
            f'<?xml version="1.0" encoding="UTF-8"?>'
            f"<Response>"
            f'<Say voice="Polly.Aditi" language="en-IN">{safe_text}</Say>'
            f'<Pause length="1"/>'
            f'<Say voice="Polly.Aditi" language="en-IN">Repeating alert. {safe_text}</Say>'
            f"</Response>"
        )

        url = f"https://api.twilio.com/2010-04-01/Accounts/{settings.TWILIO_ACCOUNT_SID}/Calls.json"
        payload = {
            "To": normalized_to,
            "From": settings.TWILIO_FROM_NUMBER,
            "Twiml": twiml,
        }

        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                res = await client.post(
                    url,
                    data=payload,
                    auth=(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN),
                )
                data = res.json()

                # Trial accounts often restrict inline `Twiml` parameter; retry using Twilio's `Url` Twimlet
                if res.status_code not in (200, 201) and "trial accounts" in (data.get("message") or "").lower():
                    twimlet_url = f"https://twimlets.com/message?Message%5B0%5D={quote_plus(spoken_message)}"
                    trial_payload = {
                        "To": normalized_to,
                        "From": settings.TWILIO_FROM_NUMBER,
                        "Url": twimlet_url,
                    }
                    res = await client.post(
                        url,
                        data=trial_payload,
                        auth=(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN),
                    )
                    data = res.json()

                if res.status_code in (200, 201):
                    return {
                        "success": True,
                        "mode": "TWILIO_LIVE",
                        "to": normalized_to,
                        "call_sid": data.get("sid"),
                        "status": data.get("status", "queued"),
                        "error": None,
                    }
                return {
                    "success": False,
                    "mode": "TWILIO_ERROR",
                    "to": normalized_to,
                    "call_sid": None,
                    "status": "FAILED",
                    "error": data.get("message") or f"Twilio HTTP {res.status_code}",
                }
        except Exception as exc:
            return {
                "success": False,
                "mode": "TWILIO_ERROR",
                "to": normalized_to,
                "call_sid": None,
                "status": "FAILED",
                "error": f"Network error calling Twilio: {str(exc)}",
            }

    @staticmethod
    async def send_location_messages(
        to_phone: str,
        message_body: str,
    ) -> Dict[str, Any]:
        """
        Automatically dispatches live location via Twilio SMS (using TWILIO_FROM_NUMBER)
        and Twilio WhatsApp (if TWILIO_WHATSAPP_FROM is configured in .env) without manual clicks.
        Never pretends a message was sent if Twilio rejects it.
        """
        normalized_to = TwilioService.normalize_phone(to_phone)
        results: Dict[str, Any] = {"sms": None, "whatsapp": None}

        if not TwilioService.is_configured():
            return results

        msg_url = f"https://api.twilio.com/2010-04-01/Accounts/{settings.TWILIO_ACCOUNT_SID}/Messages.json"
        auth = (settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)

        async with httpx.AsyncClient(timeout=10.0) as client:
            # 1. Automatic SMS with Live Location
            try:
                sms_res = await client.post(
                    msg_url,
                    data={
                        "To": normalized_to,
                        "From": settings.TWILIO_FROM_NUMBER,
                        "Body": message_body,
                    },
                    auth=auth,
                )
                sms_data = sms_res.json()
                results["sms"] = {
                    "success": sms_res.status_code in (200, 201),
                    "sid": sms_data.get("sid"),
                    "status": sms_data.get("status", "FAILED"),
                    "error": None if sms_res.status_code in (200, 201) else (sms_data.get("message") or f"HTTP {sms_res.status_code}"),
                }
            except Exception as exc:
                results["sms"] = {"success": False, "sid": None, "status": "FAILED", "error": str(exc)}

            # 2. Automatic WhatsApp via Twilio WhatsApp Sandbox (if TWILIO_WHATSAPP_FROM is configured)
            if settings.TWILIO_WHATSAPP_FROM:
                wa_from = settings.TWILIO_WHATSAPP_FROM
                if not wa_from.startswith("whatsapp:"):
                    wa_from = f"whatsapp:{wa_from}"
                wa_to = f"whatsapp:{normalized_to}"
                try:
                    wa_res = await client.post(
                        msg_url,
                        data={
                            "To": wa_to,
                            "From": wa_from,
                            "Body": message_body,
                        },
                        auth=auth,
                    )
                    wa_data = wa_res.json()
                    results["whatsapp"] = {
                        "success": wa_res.status_code in (200, 201),
                        "sid": wa_data.get("sid"),
                        "status": wa_data.get("status", "FAILED"),
                        "error": None if wa_res.status_code in (200, 201) else (wa_data.get("message") or f"HTTP {wa_res.status_code}"),
                    }
                except Exception as exc:
                    results["whatsapp"] = {"success": False, "sid": None, "status": "FAILED", "error": str(exc)}

        return results
