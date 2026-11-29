from typing import Optional, List
from pydantic import BaseModel, Field
from datetime import datetime
from app.models.enums import EmergencyTriggerType, EmergencyStatus, AttemptType, AttemptStatus

class CoordinatesPayload(BaseModel):
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    accuracy_meters: float = Field(default=10.0, ge=0.0)
    speed_mps: Optional[float] = None
    heading: Optional[float] = None

class EmergencyTriggerRequest(BaseModel):
    journey_id: Optional[str] = None
    trigger_type: EmergencyTriggerType = EmergencyTriggerType.GESTURE_SHAKE
    location: Optional[CoordinatesPayload] = None
    notes: Optional[str] = None

class EmergencyCancelRequest(BaseModel):
    reason: Optional[str] = "False activation cancelled by user"

class EmergencyResolveRequest(BaseModel):
    reason: Optional[str] = "User reached safely or resolved by user"

class EmergencyEscalateRequest(BaseModel):
    reason: Optional[str] = "Escalated by trusted contact or timeout"

class EmergencyAttemptResponse(BaseModel):
    id: str
    contact_id: Optional[str]
    contact_name: Optional[str] = None
    attempt_type: AttemptType
    status: AttemptStatus
    details: Optional[str]
    started_at: datetime
    completed_at: Optional[datetime]

class EmergencyResponse(BaseModel):
    id: str
    user_id: str
    journey_id: Optional[str]
    trigger_type: EmergencyTriggerType
    status: EmergencyStatus
    notes: Optional[str]
    started_at: datetime
    escalated_at: Optional[datetime]
    resolved_at: Optional[datetime]
    resolution_reason: Optional[str]

class EmergencyDetailResponse(BaseModel):
    emergency: EmergencyResponse
    latest_location: Optional[CoordinatesPayload] = None
    sharing_token: Optional[str] = None
    sharing_url: Optional[str] = None
    attempts: List[EmergencyAttemptResponse] = []
