from typing import Dict, Any, Optional
from datetime import datetime
from app.repositories.emergency_repository import EmergencyRepository
from app.repositories.journey_repository import JourneyRepository
from app.repositories.profile_repository import ProfileRepository
from app.services.location_service import LocationService
from app.services.help_location_service import HelpLocationService
from app.models.enums import EmergencyStatus

class AgentTools:
    """Authorized tool implementations for the SafeRoute Sathi AI Agent."""

    @staticmethod
    async def get_emergency_status(emergency_id: str) -> Dict[str, Any]:
        """Fetches verified emergency status, timestamps, and trigger mode."""
        event = EmergencyRepository.get_by_id(emergency_id)
        if not event:
            return {"error": "Emergency event not found"}
        user = ProfileRepository.get_by_id(event.user_id)
        return {
            "emergency_id": event.id,
            "user_name": user.display_name if user else "The user",
            "status": event.status.value,
            "trigger_type": event.trigger_type.value,
            "started_at": event.started_at.isoformat() + "Z",
            "escalated_at": event.escalated_at.isoformat() + "Z" if event.escalated_at else None,
            "resolved_at": event.resolved_at.isoformat() + "Z" if event.resolved_at else None,
            "notes": event.notes
        }

    @staticmethod
    async def get_latest_location(emergency_id: str) -> Dict[str, Any]:
        """Fetches verified GPS coordinates, timestamp, and reverse geocoded address."""
        loc = JourneyRepository.get_latest_location_for_emergency(emergency_id)
        if not loc:
            # Fallback to journey location if attached
            event = EmergencyRepository.get_by_id(emergency_id)
            if event and event.journey_id:
                loc = JourneyRepository.get_latest_location_for_journey(event.journey_id)
                
        if not loc:
            return {
                "location_available": False,
                "message": "Live GPS coordinates are currently pending or unavailable from the device."
            }
            
        address = await LocationService.reverse_geocode(loc.latitude, loc.longitude)
        
        return {
            "location_available": True,
            "latitude": loc.latitude,
            "longitude": loc.longitude,
            "accuracy_meters": loc.accuracy_meters,
            "recorded_at": loc.recorded_at.isoformat() + "Z",
            "address": address,
            "speed_mps": loc.speed_mps
        }

    @staticmethod
    async def get_journey_details(journey_id: str) -> Dict[str, Any]:
        """Fetches planned journey details, origin, destination, and status."""
        journey = JourneyRepository.get_by_id(journey_id)
        if not journey:
            return {"error": "Journey not found"}
        return {
            "journey_id": journey.id,
            "origin": journey.origin_label or f"{journey.origin_lat}, {journey.origin_lng}",
            "destination": journey.destination_label,
            "status": journey.status.value,
            "distance_km": journey.distance_km,
            "estimated_duration_mins": journey.estimated_duration_mins,
            "started_at": journey.started_at.isoformat() + "Z" if journey.started_at else None
        }

    @staticmethod
    async def get_contact_status(emergency_id: str) -> Dict[str, Any]:
        """Retrieves history of notification attempts and trusted contact dispatches."""
        attempts = EmergencyRepository.list_attempts(emergency_id)
        return {
            "total_attempts": len(attempts),
            "attempts": [
                {
                    "type": a.attempt_type.value,
                    "status": a.status.value,
                    "details": a.details,
                    "started_at": a.started_at.isoformat() + "Z"
                }
                for a in attempts
            ]
        }

    @staticmethod
    async def request_escalation(emergency_id: str, reason: str = "Trusted contact request") -> Dict[str, Any]:
        """Escalates the emergency event to tier-2 alerting."""
        event = EmergencyRepository.update_status(
            emergency_id,
            EmergencyStatus.ESCALATED,
            reason=f"AI Agent Escalation: {reason}"
        )
        if not event:
            return {"error": "Failed to escalate event"}
        return {
            "success": True,
            "emergency_id": event.id,
            "new_status": event.status.value,
            "escalated_at": event.escalated_at.isoformat() + "Z" if event.escalated_at else None
        }

    @staticmethod
    async def get_nearby_assistance(
        latitude: float,
        longitude: float,
        radius_meters: int = 3000
    ) -> Dict[str, Any]:
        """Queries nearby police stations and hospitals from OpenStreetMap."""
        help_data = await HelpLocationService.get_nearby_help(latitude, longitude, radius_meters)
        return {
            "police_stations": [
                {
                    "name": p.name,
                    "distance_meters": p.distance_meters,
                    "address": p.address,
                    "phone": p.phone
                }
                for p in help_data.police_stations[:3]
            ],
            "hospitals": [
                {
                    "name": h.name,
                    "distance_meters": h.distance_meters,
                    "address": h.address,
                    "phone": h.phone
                }
                for h in help_data.hospitals[:3]
            ]
        }
