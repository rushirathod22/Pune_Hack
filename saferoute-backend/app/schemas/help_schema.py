from typing import Optional, List
from pydantic import BaseModel

class HelpFacility(BaseModel):
    id: str
    name: str
    type: str # 'police' | 'hospital' | 'pharmacy' | 'public_safe_place'
    latitude: float
    longitude: float
    distance_meters: int
    address: Optional[str] = None
    phone: Optional[str] = None
    emergency_available: bool = True
    source: str = "OpenStreetMap Contributors"

class NearbyHelpResponse(BaseModel):
    latitude: float
    longitude: float
    radius_meters: int
    police_stations: List[HelpFacility] = []
    hospitals: List[HelpFacility] = []
    disclaimer: str = (
        "Facility records are retrieved from OpenStreetMap data. "
        "Staffing, operating hours, and active availability are not guaranteed. "
        "For immediate life-threatening danger, contact local police directly."
    )
