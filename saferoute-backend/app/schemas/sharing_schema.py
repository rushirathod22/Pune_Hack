from typing import Optional, List
from pydantic import BaseModel
from datetime import datetime
from app.schemas.emergency_schema import CoordinatesPayload, EmergencyAttemptResponse
from app.models.enums import EmergencyStatus, JourneyStatus

class SharingSessionCreate(BaseModel):
    emergency_id: str
    expires_in_hours: Optional[int] = 2

class SharingSessionResponse(BaseModel):
    id: str
    emergency_id: str
    token: str
    dashboard_url: str
    expires_at: datetime

class SharedEmergencyDetailResponse(BaseModel):
    emergency_id: str
    user_name: str
    status: EmergencyStatus
    trigger_type: str
    started_at: datetime
    escalated_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    latest_location: Optional[CoordinatesPayload] = None
    reverse_address: Optional[str] = None
    journey: Optional[dict] = None
    contacts_notified: List[EmergencyAttemptResponse] = []
    is_escalated: bool = False
    is_resolved: bool = False
