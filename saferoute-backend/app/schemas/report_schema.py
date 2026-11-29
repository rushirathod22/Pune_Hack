from typing import Optional, List, Dict
from pydantic import BaseModel, Field
from datetime import datetime
from app.models.enums import ReportCategory, ReportStatus

class ReportCreate(BaseModel):
    category: ReportCategory
    description: str = Field(..., min_length=5, max_length=500)
    latitude: float = Field(..., ge=-90.0, le=90.0)
    longitude: float = Field(..., ge=-180.0, le=180.0)
    area_label: Optional[str] = None
    severity: int = Field(default=3, ge=1, le=5)
    expires_in_days: int = Field(default=30, ge=1, le=90)

class ReportResponse(BaseModel):
    id: str
    category: ReportCategory
    description: str
    latitude: float
    longitude: float
    area_label: Optional[str]
    severity: int
    verifications_count: int
    status: ReportStatus
    expires_at: datetime
    created_at: datetime
    resolved_at: Optional[datetime] = None

class CivicAnalyticsResponse(BaseModel):
    total_reports: int
    active_or_verified: int
    resolved_count: int
    resolution_rate_percent: float
    by_category: Dict[str, int]
    repeat_hotspots: List[str]
    privacy_note: str = "All community hazard reports are anonymized and contain zero user PII."
