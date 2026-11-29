from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class LatLng(BaseModel):
    lat: float = Field(..., ge=-90.0, le=90.0)
    lng: float = Field(..., ge=-180.0, le=180.0)

class GeocodeItem(BaseModel):
    display_name: str
    lat: float
    lng: float
    place_type: Optional[str] = None
    bounding_box: Optional[List[float]] = None

class GeocodeRequest(BaseModel):
    query: str = Field(..., min_length=2)
    limit: int = Field(default=5, ge=1, le=10)

class RoutePreferenceInput(BaseModel):
    prioritize_lighting: bool = True
    prioritize_public_activity: bool = True
    avoid_isolated_stretches: bool = True
    prefer_transit_proximity: bool = False

class RouteCalculateRequest(BaseModel):
    origin: LatLng
    destination: LatLng
    origin_label: Optional[str] = "Origin"
    destination_label: Optional[str] = "Destination"
    preferences: RoutePreferenceInput = Field(default_factory=RoutePreferenceInput)

class RouteFactorScore(BaseModel):
    distance_score: float
    lighting_score: float
    activity_score: float
    transit_score: float
    is_data_estimated: bool = True

class RouteOption(BaseModel):
    id: str
    name: str
    distance_meters: float
    duration_seconds: float
    distance_km: float
    duration_mins: int
    geometry: Optional[Any] = None # GeoJSON or polyline coordinates
    ranking_score: float
    is_recommended: bool = False
    factors: RouteFactorScore
    explanation: str
    context_tags: List[str] = []

class RouteCalculateResponse(BaseModel):
    origin: LatLng
    destination: LatLng
    routes: List[RouteOption]
    disclaimer: str = (
        "Route rankings reflect user preference weighting and available street activity indicators. "
        "They do not guarantee absolute safety or replace personal vigilance."
    )
