from fastapi import APIRouter, Query
from app.schemas.help_schema import NearbyHelpResponse
from app.services.help_location_service import HelpLocationService

router = APIRouter(prefix="/help", tags=["Nearby Assistance"])

@router.get("/nearby", response_model=NearbyHelpResponse)
async def get_nearby_help(
    lat: float = Query(..., ge=-90.0, le=90.0),
    lng: float = Query(..., ge=-180.0, le=180.0),
    radius_meters: int = Query(default=3500, ge=500, le=15000)
):
    return await HelpLocationService.get_nearby_help(lat, lng, radius_meters)
