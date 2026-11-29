from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas.profile_schema import ProfileResponse, ProfileUpdate
from app.repositories.profile_repository import ProfileRepository
from app.security.auth import get_current_user_id

router = APIRouter(prefix="/profile", tags=["Profile"])

@router.get("", response_model=ProfileResponse)
async def get_profile(user_id: str = Depends(get_current_user_id)):
    profile = ProfileRepository.get_by_id(user_id)
    if not profile:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")
    return profile

@router.patch("", response_model=ProfileResponse)
async def update_profile(data: ProfileUpdate, user_id: str = Depends(get_current_user_id)):
    updated = ProfileRepository.update(user_id, data)
    if not updated:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Profile not found")
    return updated
