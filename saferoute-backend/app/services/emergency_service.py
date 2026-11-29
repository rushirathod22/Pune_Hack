from typing import Optional, Dict, Any, Tuple
from datetime import datetime
from app.repositories.emergency_repository import EmergencyRepository
from app.repositories.journey_repository import JourneyRepository
from app.services.notification_service import NotificationService
from app.models.entities import EmergencyEvent, LocationUpdate, SharingSession
from app.models.enums import EmergencyStatus, EmergencyTriggerType
from app.schemas.emergency_schema import (
    EmergencyTriggerRequest,
    EmergencyDetailResponse,
    EmergencyResponse,
    EmergencyAttemptResponse,
    CoordinatesPayload,
)
from app.config import settings

class EmergencyService:
    @staticmethod
    def trigger_emergency(
        user_id: str,
        request: EmergencyTriggerRequest
    ) -> Tuple[EmergencyEvent, str, str]:
        """
        Orchestrates an emergency trigger:
        1. Checks for rapid duplicate triggers within the cooldown window (default 30s).
        2. Persists the emergency event.
        3. Captures the latest location snapshot.
        4. Generates a secure sharing session.
        5. Dispatches notifications to enabled trusted contacts.
        Returns: (EmergencyEvent, raw_sharing_token, dashboard_url)
        """
        # Deduplication check
        existing = EmergencyRepository.get_active_emergency_for_user(
            user_id, cooldown_seconds=settings.EMERGENCY_COOLDOWN_SECONDS
        )
        if existing:
            # If an emergency was already triggered within cooldown, reuse and refresh location
            if request.location:
                JourneyRepository.add_location_update(
                    latitude=request.location.latitude,
                    longitude=request.location.longitude,
                    emergency_id=existing.id,
                    journey_id=existing.journey_id,
                    accuracy_meters=request.location.accuracy_meters,
                    speed_mps=request.location.speed_mps,
                    heading=request.location.heading
                )
            # Fetch existing sharing token or generate new one
            session, token = EmergencyRepository.create_sharing_session(
                existing.id, hours=settings.EMERGENCY_SHARING_EXPIRY_HOURS
            )
            dash_url = f"{settings.WEB_DASHBOARD_BASE_URL}/{token}"
            return existing, token, dash_url

        # Create new emergency event
        event = EmergencyRepository.create(
            user_id=user_id,
            trigger_type=request.trigger_type,
            journey_id=request.journey_id,
            notes=request.notes
        )
        
        # Advance status to DISPATCHING (or ESCALATED immediately on 3-tap police trigger)
        initial_status = (
            EmergencyStatus.ESCALATED
            if request.trigger_type == EmergencyTriggerType.TRIPLE_TAP_POLICE
            else EmergencyStatus.DISPATCHING
        )
        EmergencyRepository.update_status(
            event.id,
            initial_status,
            reason="3-tap triple emergency escalation" if initial_status == EmergencyStatus.ESCALATED else None
        )
        event.status = initial_status

        # Persist location snapshot if provided
        if request.location:
            JourneyRepository.add_location_update(
                latitude=request.location.latitude,
                longitude=request.location.longitude,
                emergency_id=event.id,
                journey_id=request.journey_id,
                accuracy_meters=request.location.accuracy_meters,
                speed_mps=request.location.speed_mps,
                heading=request.location.heading
            )
            
        # Create sharing session
        session, raw_token = EmergencyRepository.create_sharing_session(
            event.id, hours=settings.EMERGENCY_SHARING_EXPIRY_HOURS
        )
        dashboard_url = f"{settings.WEB_DASHBOARD_BASE_URL}/{raw_token}"

        # Dispatch notifications
        NotificationService.dispatch_emergency_notifications(
            emergency_id=event.id,
            user_id=user_id,
            sharing_token=raw_token,
            trigger_type=request.trigger_type,
            lat=request.location.latitude if request.location else None,
            lng=request.location.longitude if request.location else None,
        )

        return event, raw_token, dashboard_url

    @staticmethod
    def escalate_emergency(emergency_id: str, reason: str = "Manual escalation") -> Optional[EmergencyEvent]:
        """Transitions emergency to ESCALATED and triggers backup alerts."""
        event = EmergencyRepository.get_by_id(emergency_id)
        if not event or event.status in (EmergencyStatus.RESOLVED, EmergencyStatus.CANCELLED):
            return None
        return EmergencyRepository.update_status(emergency_id, EmergencyStatus.ESCALATED, reason)

    @staticmethod
    def cancel_emergency(emergency_id: str, reason: str = "False activation cancelled by user") -> Optional[EmergencyEvent]:
        """Cancels an emergency event (e.g. during grace period)."""
        event = EmergencyRepository.get_by_id(emergency_id)
        if not event or event.status in (EmergencyStatus.RESOLVED, EmergencyStatus.CANCELLED):
            return None
        return EmergencyRepository.update_status(emergency_id, EmergencyStatus.CANCELLED, reason)

    @staticmethod
    def resolve_emergency(emergency_id: str, reason: str = "User arrived safely") -> Optional[EmergencyEvent]:
        """Resolves an active emergency."""
        event = EmergencyRepository.get_by_id(emergency_id)
        if not event or event.status in (EmergencyStatus.RESOLVED, EmergencyStatus.CANCELLED):
            return None
        return EmergencyRepository.update_status(emergency_id, EmergencyStatus.RESOLVED, reason)

    @staticmethod
    def get_emergency_details(emergency_id: str) -> Optional[EmergencyDetailResponse]:
        event = EmergencyRepository.get_by_id(emergency_id)
        if not event:
            return None
            
        loc = JourneyRepository.get_latest_location_for_emergency(emergency_id)
        loc_payload = None
        if loc:
            loc_payload = CoordinatesPayload(
                latitude=loc.latitude,
                longitude=loc.longitude,
                accuracy_meters=loc.accuracy_meters,
                speed_mps=loc.speed_mps,
                heading=loc.heading
            )
            
        attempts = EmergencyRepository.list_attempts(emergency_id)
        attempt_responses = [
            EmergencyAttemptResponse(
                id=a.id,
                contact_id=a.contact_id,
                attempt_type=a.attempt_type,
                status=a.status,
                details=a.details,
                started_at=a.started_at,
                completed_at=a.completed_at
            )
            for a in attempts
        ]
        
        return EmergencyDetailResponse(
            emergency=EmergencyResponse(
                id=event.id,
                user_id=event.user_id,
                journey_id=event.journey_id,
                trigger_type=event.trigger_type,
                status=event.status,
                notes=event.notes,
                started_at=event.started_at,
                escalated_at=event.escalated_at,
                resolved_at=event.resolved_at,
                resolution_reason=event.resolution_reason
            ),
            latest_location=loc_payload,
            attempts=attempt_responses
        )
