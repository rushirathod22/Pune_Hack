from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.emergency_schema import (
    EmergencyTriggerRequest,
    EmergencyDetailResponse,
    EmergencyResponse,
    CoordinatesPayload,
    EmergencyEscalateRequest,
    EmergencyCancelRequest,
    EmergencyResolveRequest,
)
from app.services.emergency_service import EmergencyService
from app.repositories.emergency_repository import EmergencyRepository
from app.repositories.journey_repository import JourneyRepository
from app.security.auth import get_current_user_id

router = APIRouter(prefix="/emergencies", tags=["Emergencies"])

@router.post("", response_model=EmergencyDetailResponse, status_code=status.HTTP_201_CREATED)
async def trigger_emergency(
    request: EmergencyTriggerRequest,
    user_id: str = Depends(get_current_user_id)
):
    event, raw_token, dashboard_url = EmergencyService.trigger_emergency(user_id, request)
    detail = EmergencyService.get_emergency_details(event.id)
    if detail:
        detail.sharing_token = raw_token
        detail.sharing_url = dashboard_url
    return detail

@router.get("/{emergency_id}", response_model=EmergencyDetailResponse)
async def get_emergency(emergency_id: str, user_id: str = Depends(get_current_user_id)):
    detail = EmergencyService.get_emergency_details(emergency_id)
    if not detail or detail.emergency.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency event not found")
    return detail

@router.post("/{emergency_id}/location")
async def update_emergency_location(
    emergency_id: str,
    location: CoordinatesPayload,
    user_id: str = Depends(get_current_user_id)
):
    event = EmergencyRepository.get_by_id(emergency_id)
    if not event or event.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency event not found")
    loc = JourneyRepository.add_location_update(
        latitude=location.latitude,
        longitude=location.longitude,
        emergency_id=emergency_id,
        journey_id=event.journey_id,
        accuracy_meters=location.accuracy_meters,
        speed_mps=location.speed_mps,
        heading=location.heading
    )
    return {"status": "recorded", "location_id": loc.id, "recorded_at": loc.recorded_at}

@router.post("/{emergency_id}/escalate", response_model=EmergencyResponse)
async def escalate_emergency(
    emergency_id: str,
    request: EmergencyEscalateRequest = EmergencyEscalateRequest(),
    user_id: str = Depends(get_current_user_id)
):
    event = EmergencyRepository.get_by_id(emergency_id)
    if not event or event.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency event not found")
    updated = EmergencyService.escalate_emergency(emergency_id, request.reason or "Manual escalation")
    if not updated:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot escalate closed emergency")
    return updated

@router.post("/{emergency_id}/cancel", response_model=EmergencyResponse)
async def cancel_emergency(
    emergency_id: str,
    request: EmergencyCancelRequest = EmergencyCancelRequest(),
    user_id: str = Depends(get_current_user_id)
):
    event = EmergencyRepository.get_by_id(emergency_id)
    if not event or event.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency event not found")
    updated = EmergencyService.cancel_emergency(emergency_id, request.reason or "False activation cancelled")
    if not updated:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot cancel closed emergency")
    return updated

@router.post("/{emergency_id}/resolve", response_model=EmergencyResponse)
async def resolve_emergency(
    emergency_id: str,
    request: EmergencyResolveRequest = EmergencyResolveRequest(),
    user_id: str = Depends(get_current_user_id)
):
    event = EmergencyRepository.get_by_id(emergency_id)
    if not event or event.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Emergency event not found")
    updated = EmergencyService.resolve_emergency(emergency_id, request.reason or "Resolved by user")
    if not updated:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot resolve closed emergency")
    return updated
