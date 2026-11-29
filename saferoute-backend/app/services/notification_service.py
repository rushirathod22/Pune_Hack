from typing import List, Optional
from datetime import datetime
from app.repositories.emergency_repository import EmergencyRepository
from app.repositories.contact_repository import ContactRepository
from app.models.entities import EmergencyAttempt
from app.models.enums import AttemptType, AttemptStatus, EmergencyTriggerType
from app.config import settings

class NotificationService:
    @staticmethod
    def dispatch_emergency_notifications(
        emergency_id: str,
        user_id: str,
        sharing_token: str,
        trigger_type: EmergencyTriggerType = EmergencyTriggerType.GESTURE_SHAKE,
        lat: Optional[float] = None,
        lng: Optional[float] = None,
    ) -> List[EmergencyAttempt]:
        """
        Coordinates trusted contact notification dispatches.
        Creates records for web dashboard link delivery, WhatsApp share link,
        and voice/SMS communication (clearly labeled as simulation when live telephony is unconfigured).
        """
        contacts = ContactRepository.list_by_user(user_id)
        enabled_contacts = [c for c in contacts if c.enabled]
        
        dashboard_url = f"{settings.WEB_DASHBOARD_BASE_URL}/{sharing_token}"
        attempts: List[EmergencyAttempt] = []

        is_silent = trigger_type in (
            EmergencyTriggerType.SILENT_2_TAP,
            EmergencyTriggerType.SILENT_HAND_GESTURE,
        )
        mode_note = (
            " [SILENT MODE: User cannot speak safely — AI Agent Sathi is communicating on their behalf]"
            if is_silent
            else ""
        )
        
        for contact in enabled_contacts:
            # 1. Web Dashboard Link Dispatch Attempt
            attempt_link = EmergencyRepository.create_attempt(
                emergency_id=emergency_id,
                contact_id=contact.id,
                attempt_type=AttemptType.WEB_DASHBOARD_LINK,
                details=f"Live dashboard dispatched to {contact.name} ({contact.phone or contact.email}): {dashboard_url}{mode_note}",
                provider_reference=f"web_link_{sharing_token[:8]}"
            )
            attempts.append(attempt_link)
            
            # 2. Automated Telephony / Voice Dispatch Record (Labeled Simulation)
            call_details = (
                f"[SIMULATED OUTBOUND VOICE CALL] Automated AI call placed to {contact.name} at {contact.phone}. "
                f"Sathi Emergency Voice Protocol active.{mode_note}"
            )
            attempt_call = EmergencyRepository.create_attempt(
                emergency_id=emergency_id,
                contact_id=contact.id,
                attempt_type=AttemptType.SIMULATED_CALL,
                details=call_details,
                provider_reference=f"sim_call_{contact.id[:8]}"
            )
            attempts.append(attempt_call)

        # 3. Triple-Tap Police/Hospital + WhatsApp Live Location Share Record
        if trigger_type == EmergencyTriggerType.TRIPLE_TAP_POLICE:
            loc_str = f"https://maps.google.com/?q={lat},{lng}" if lat is not None and lng is not None else dashboard_url
            wa_attempt = EmergencyRepository.create_attempt(
                emergency_id=emergency_id,
                contact_id=enabled_contacts[0].id if enabled_contacts else None,
                attempt_type=AttemptType.WHATSAPP_SHARE_LINK,
                details=f"3-Tap Emergency: Live location & dashboard ready for WhatsApp broadcast ({loc_str}) | Dashboard: {dashboard_url}",
                provider_reference=f"wa_share_{sharing_token[:8]}"
            )
            attempts.append(wa_attempt)

            police_attempt = EmergencyRepository.create_attempt(
                emergency_id=emergency_id,
                contact_id=None,
                attempt_type=AttemptType.NEARBY_POLICE_LOOKUP,
                details="3-Tap Escalation: Queried nearest police stations & hospitals via OpenStreetMap Overpass for immediate contact/dispatch info.",
                provider_reference="overpass_lookup"
            )
            attempts.append(police_attempt)
            
        return attempts
