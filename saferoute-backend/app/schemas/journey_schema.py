from typing import Optional
from pydantic import BaseModel, Field
from datetime import datetime
from app.models.enums import JourneyStatus

class JourneyCreate(BaseModel):
    origin_lat: float = Field(..., ge=-90.0, le=90.0)
    origin_lng: float = Field(..., ge=-180.0, le=180.0)
    origin_label: Optional[str] = "Current Location"
    destination_lat: float = Field(..., ge=-90.0, le=90.0)
    destination_lng: float = Field(..., ge=-180.0, le=180.0)
    destination_label: str = Field(..., min_length=1)
    selected_route_id: Optional[str] = None
    distance_km: Optional[float] = None
    estimated_duration_mins: Optional[int] = None

class JourneyLocationUpdate(BaseModel):
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    accuracy_meters: float = Field(default=10.0, ge=0.0)
    speed_mps: Optional[float] = None
    heading: Optional[float] = None

class JourneyResponse(BaseModel):
    id: str
    user_id: str
    origin_lat: float
    origin_lng: float
    origin_label: Optional[str]
    destination_lat: float
    destination_lng: float
    destination_label: str
    selected_route_id: Optional[str]
    distance_km: Optional[float]
    estimated_duration_mins: Optional[int]
    status: JourneyStatus
    started_at: Optional[datetime]
    ended_at: Optional[datetime]
    created_at: datetime
