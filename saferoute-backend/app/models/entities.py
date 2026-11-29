from datetime import datetime
from typing import Optional, Dict, Any
from pydantic import BaseModel, Field
import uuid
from app.models.enums import (
    JourneyStatus,
    EmergencyTriggerType,
    EmergencyStatus,
    AttemptType,
    AttemptStatus,
)

class Profile(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    display_name: str
    email: str
    phone: Optional[str] = None
    preferred_language: str = "en"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class TrustedContact(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    name: str
    phone: str
    email: Optional[str] = None
    relationship: str = "Family"
    priority: int = 1
    enabled: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class Journey(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    origin_lat: float
    origin_lng: float
    origin_label: Optional[str] = None
    destination_lat: float
    destination_lng: float
    destination_label: str
    selected_route_id: Optional[str] = None
    distance_km: Optional[float] = None
    estimated_duration_mins: Optional[int] = None
    status: JourneyStatus = JourneyStatus.PLANNED
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class LocationUpdate(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    journey_id: Optional[str] = None
    emergency_id: Optional[str] = None
    latitude: float
    longitude: float
    accuracy_meters: float = 10.0
    speed_mps: Optional[float] = None
    heading: Optional[float] = None
    recorded_at: datetime = Field(default_factory=datetime.utcnow)

class EmergencyEvent(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    journey_id: Optional[str] = None
    trigger_type: EmergencyTriggerType = EmergencyTriggerType.GESTURE_SHAKE
    status: EmergencyStatus = EmergencyStatus.TRIGGERED
    notes: Optional[str] = None
    started_at: datetime = Field(default_factory=datetime.utcnow)
    escalated_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    resolution_reason: Optional[str] = None

class EmergencyAttempt(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    emergency_id: str
    contact_id: Optional[str] = None
    attempt_type: AttemptType = AttemptType.WEB_DASHBOARD_LINK
    status: AttemptStatus = AttemptStatus.INITIATED
    details: Optional[str] = None
    provider_reference: Optional[str] = None
    started_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None

class SharingSession(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    emergency_id: str
    token_hash: str
    access_scope: str = "TRUSTED_CONTACT_READ_ONLY"
    expires_at: datetime
    revoked_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserPreference(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    preference_key: str
    preference_value: Dict[str, Any]
    updated_at: datetime = Field(default_factory=datetime.utcnow)
