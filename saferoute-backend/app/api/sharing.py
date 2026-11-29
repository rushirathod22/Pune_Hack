from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.sharing_schema import (
    SharingSessionCreate,
    SharingSessionResponse,
    SharedEmergencyDetailResponse,
)
from app.schemas.emergency_schema import CoordinatesPayload, EmergencyAttemptResponse, EmergencyEscalateRequest
from app.repositories.emergency_repository import EmergencyRepository
from app.repositories.journey_repository import JourneyRepository
from app.repositories.profile_repository import ProfileRepository
from app.repositories.contact_repository import ContactRepository
from app.services.location_service import LocationService
from app.services.emergency_service import EmergencyService
from app.services.twilio_service import TwilioService
from app.security.sharing_tokens import hash_token
from app.security.auth import get_current_user_id
from app.models.enums import EmergencyStatus, AttemptType
from app.config import settings
from pydantic import BaseModel
from typing import Optional

class TwilioCallRequest(BaseModel):
    to_phone: Optional[str] = None
    spoken_message: Optional[str] = None

router = APIRouter(prefix="/sharing", tags=["Emergency Sharing"])

@router.post("", response_model=SharingSessionResponse, status_code=status.HTTP_201_CREATED)
async def create_sharing_session(
    request: SharingSessionCreate,
    user_id: str = Depends(get_current_user_id)
):
    event = EmergencyRepository.get_by_id(request.emergency_id)
    if not event or event.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency not found")
        
    session, raw_token = EmergencyRepository.create_sharing_session(
        event.id, hours=request.expires_in_hours or settings.EMERGENCY_SHARING_EXPIRY_HOURS
    )
    return SharingSessionResponse(
        id=session.id,
        emergency_id=session.emergency_id,
        token=raw_token,
        dashboard_url=f"{settings.WEB_DASHBOARD_BASE_URL}/{raw_token}",
        expires_at=session.expires_at
    )

@router.get("/{token}", response_model=SharedEmergencyDetailResponse)
async def get_shared_emergency(token: str):
    token_hash = hash_token(token)
    session = EmergencyRepository.get_sharing_session_by_token_hash(token_hash)
    
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invalid sharing link")
    if session.revoked_at is not None:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Sharing link has been revoked")
    if session.expires_at < datetime.utcnow():
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Sharing link has expired")
        
    event = EmergencyRepository.get_by_id(session.emergency_id)
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency event not found")
        
    profile = ProfileRepository.get_by_id(event.user_id)
    user_name = profile.display_name if profile else "SafeRoute User"
    
    # Latest location
    loc = JourneyRepository.get_latest_location_for_emergency(event.id)
    if not loc and event.journey_id:
        loc = JourneyRepository.get_latest_location_for_journey(event.journey_id)
        
    loc_payload = None
    rev_addr = None
    if loc:
        loc_payload = CoordinatesPayload(
            latitude=loc.latitude,
            longitude=loc.longitude,
            accuracy_meters=loc.accuracy_meters,
            speed_mps=loc.speed_mps,
            heading=loc.heading
        )
        rev_addr = await LocationService.reverse_geocode(loc.latitude, loc.longitude)
        
    # Journey context
    journey_dict = None
    if event.journey_id:
        j = JourneyRepository.get_by_id(event.journey_id)
        if j:
            journey_dict = {
                "origin_label": j.origin_label,
                "destination_label": j.destination_label,
                "distance_km": j.distance_km,
                "estimated_duration_mins": j.estimated_duration_mins,
                "status": j.status.value
            }
            
    # Contact attempts
    attempts = EmergencyRepository.list_attempts(event.id)
    contacts = {c.id: c.name for c in ContactRepository.list_by_user(event.user_id)}
    attempt_resps = [
        EmergencyAttemptResponse(
            id=a.id,
            contact_id=a.contact_id,
            contact_name=contacts.get(a.contact_id, "Trusted Contact"),
            attempt_type=a.attempt_type,
            status=a.status,
            details=a.details,
            started_at=a.started_at,
            completed_at=a.completed_at
        )
        for a in attempts
    ]
    
    return SharedEmergencyDetailResponse(
        emergency_id=event.id,
        user_name=user_name,
        status=event.status,
        trigger_type=event.trigger_type.value,
        started_at=event.started_at,
        escalated_at=event.escalated_at,
        resolved_at=event.resolved_at,
        latest_location=loc_payload,
        reverse_address=rev_addr,
        journey=journey_dict,
        contacts_notified=attempt_resps,
        is_escalated=(event.status == EmergencyStatus.ESCALATED),
        is_resolved=(event.status in (EmergencyStatus.RESOLVED, EmergencyStatus.CANCELLED))
    )

@router.post("/{token}/escalate")
async def escalate_via_token(token: str, request: EmergencyEscalateRequest = EmergencyEscalateRequest()):
    token_hash = hash_token(token)
    session = EmergencyRepository.get_sharing_session_by_token_hash(token_hash)
    if not session or session.revoked_at is not None or session.expires_at < datetime.utcnow():
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid or expired sharing token")
        
    updated = EmergencyService.escalate_emergency(
        session.emergency_id,
        request.reason or "Escalated by trusted contact via dashboard"
    )
    if not updated:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot escalate closed emergency")
    return {"status": updated.status.value, "escalated_at": updated.escalated_at}

@router.post("/{token}/call-twilio")
async def trigger_twilio_call_via_token(token: str, request: TwilioCallRequest = TwilioCallRequest()):
    token_hash = hash_token(token)
    session = EmergencyRepository.get_sharing_session_by_token_hash(token_hash)
    if not session or session.revoked_at is not None or session.expires_at < datetime.utcnow():
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid or expired sharing token")

    event = EmergencyRepository.get_by_id(session.emergency_id)
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency event not found")

    profile = ProfileRepository.get_by_id(event.user_id)
    user_name = profile.display_name if profile else "SafeRoute User"

    contacts = ContactRepository.list_by_user(event.user_id)
    primary = contacts[0] if contacts else None
    target_phone = request.to_phone or (primary.phone if primary else "+919545696585")
    contact_name = primary.name if primary else "Emergency Contact"

    loc = JourneyRepository.get_latest_location_for_emergency(event.id)
    loc_text = "currently updating"
    maps_link = ""
    if loc:
        addr = await LocationService.reverse_geocode(loc.latitude, loc.longitude)
        loc_text = f"near {addr} (latitude {loc.latitude:.4f}, longitude {loc.longitude:.4f})"
        maps_link = f"https://maps.google.com/?q={loc.latitude},{loc.longitude}"

    spoken = request.spoken_message or (
        f"Hello {contact_name}. This is Sathi AI calling on behalf of {user_name}. "
        f"{user_name} may be in danger and triggered an emergency alert. "
        f"Their latest verified location is {loc_text}. Please check your SafeRoute Sathi dashboard immediately."
    )

    result = await TwilioService.place_emergency_voice_call(target_phone, spoken)

    # Automatically send live location via SMS & WhatsApp (if configured) alongside the voice call
    dashboard_url = f"{settings.WEB_DASHBOARD_BASE_URL}/{token}"
    text_alert = (
        f"EMERGENCY ALERT (SafeRoute Sathi): {user_name} needs help!\n"
        f"Location: {loc_text}\n"
        + (f"Google Maps: {maps_link}\n" if maps_link else "")
        + f"Live Dashboard: {dashboard_url}"
    )
    msg_results = await TwilioService.send_location_messages(target_phone, text_alert)
    result["sms"] = msg_results.get("sms")
    result["whatsapp"] = msg_results.get("whatsapp")

    EmergencyRepository.create_attempt(
        emergency_id=event.id,
        contact_id=primary.id if primary else None,
        attempt_type=AttemptType.SIMULATED_CALL if not result["success"] else AttemptType.SMS_NOTIFICATION,
        details=(
            f"[TWILIO LIVE CALL {result['status']}] To {result['to']} (SID: {result['call_sid']})"
            if result["success"]
            else f"[TWILIO CALL {result['status']}] To {result['to']}: {result['error']}"
        ),
        provider_reference=result.get("call_sid") or result["mode"],
    )

    if result["sms"]:
        sms_info = result["sms"]
        EmergencyRepository.create_attempt(
            emergency_id=event.id,
            contact_id=primary.id if primary else None,
            attempt_type=AttemptType.SMS_NOTIFICATION,
            details=(
                f"[TWILIO AUTO SMS {sms_info['status']}] Live location sent to {result['to']} (SID: {sms_info['sid']})"
                if sms_info["success"]
                else f"[TWILIO AUTO SMS FAILED] To {result['to']}: {sms_info['error']}"
            ),
            provider_reference=sms_info.get("sid") or "twilio_sms",
        )

    if result["whatsapp"]:
        wa_info = result["whatsapp"]
        EmergencyRepository.create_attempt(
            emergency_id=event.id,
            contact_id=primary.id if primary else None,
            attempt_type=AttemptType.WHATSAPP_SHARE_LINK,
            details=(
                f"[TWILIO AUTO WHATSAPP {wa_info['status']}] Live location sent to {result['to']} (SID: {wa_info['sid']})"
                if wa_info["success"]
                else f"[TWILIO AUTO WHATSAPP FAILED] To {result['to']}: {wa_info['error']}"
            ),
            provider_reference=wa_info.get("sid") or "twilio_whatsapp",
        )

    return result

@router.post("/{token}/location")
async def update_location_via_token(token: str, location: CoordinatesPayload):
    token_hash = hash_token(token)
    session = EmergencyRepository.get_sharing_session_by_token_hash(token_hash)
    if not session or session.revoked_at is not None or session.expires_at < datetime.utcnow():
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid or expired sharing token")

    event = EmergencyRepository.get_by_id(session.emergency_id)
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency event not found")

    loc = JourneyRepository.add_location_update(
        latitude=location.latitude,
        longitude=location.longitude,
        emergency_id=event.id,
        journey_id=event.journey_id,
        accuracy_meters=location.accuracy_meters,
        speed_mps=location.speed_mps,
        heading=location.heading,
    )
    return {"status": "recorded", "location_id": loc.id, "recorded_at": loc.recorded_at}

@router.delete("/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
async def revoke_sharing(session_id: str, user_id: str = Depends(get_current_user_id)):
    revoked = EmergencyRepository.revoke_sharing_session(session_id)
    if not revoked:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Sharing session not found")
    return None
