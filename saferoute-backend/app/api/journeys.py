from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.journey_schema import JourneyCreate, JourneyResponse, JourneyLocationUpdate
from app.repositories.journey_repository import JourneyRepository
from app.models.enums import JourneyStatus
from app.security.auth import get_current_user_id

router = APIRouter(prefix="/journeys", tags=["Journeys"])

@router.post("", response_model=JourneyResponse, status_code=status.HTTP_201_CREATED)
async def create_journey(data: JourneyCreate, user_id: str = Depends(get_current_user_id)):
    return JourneyRepository.create(user_id, data)

@router.get("/{journey_id}", response_model=JourneyResponse)
async def get_journey(journey_id: str, user_id: str = Depends(get_current_user_id)):
    journey = JourneyRepository.get_by_id(journey_id)
    if not journey or journey.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Journey not found")
    return journey

@router.post("/{journey_id}/start", response_model=JourneyResponse)
async def start_journey(journey_id: str, user_id: str = Depends(get_current_user_id)):
    journey = JourneyRepository.get_by_id(journey_id)
    if not journey or journey.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Journey not found")
    updated = JourneyRepository.update_status(journey_id, JourneyStatus.IN_PROGRESS)
    return updated

@router.post("/{journey_id}/location")
async def update_journey_location(
    journey_id: str,
    location: JourneyLocationUpdate,
    user_id: str = Depends(get_current_user_id)
):
    journey = JourneyRepository.get_by_id(journey_id)
    if not journey or journey.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Journey not found")
    loc = JourneyRepository.add_location_update(
        latitude=location.latitude,
        longitude=location.longitude,
        journey_id=journey_id,
        accuracy_meters=location.accuracy_meters,
        speed_mps=location.speed_mps,
        heading=location.heading
    )
    return {"status": "recorded", "location_id": loc.id, "recorded_at": loc.recorded_at}

@router.post("/{journey_id}/complete", response_model=JourneyResponse)
async def complete_journey(journey_id: str, user_id: str = Depends(get_current_user_id)):
    journey = JourneyRepository.get_by_id(journey_id)
    if not journey or journey.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Journey not found")
    updated = JourneyRepository.update_status(journey_id, JourneyStatus.COMPLETED)
    return updated
