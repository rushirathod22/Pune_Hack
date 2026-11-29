from typing import List
from fastapi import APIRouter
from app.schemas.route_schema import (
    GeocodeRequest,
    GeocodeItem,
    RouteCalculateRequest,
    RouteCalculateResponse,
)
from app.services.route_service import RouteService

router = APIRouter(prefix="/routes", tags=["Route Intelligence"])

@router.post("/geocode", response_model=List[GeocodeItem])
async def geocode_destination(request: GeocodeRequest):
    return await RouteService.geocode_query(request.query, request.limit)

@router.post("/calculate", response_model=RouteCalculateResponse)
async def calculate_routes(request: RouteCalculateRequest):
    return await RouteService.calculate_and_rank_routes(
        request.origin,
        request.destination,
        request.preferences
    )
