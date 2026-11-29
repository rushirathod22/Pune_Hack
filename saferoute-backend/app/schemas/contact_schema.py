from typing import Optional
from pydantic import BaseModel, Field
from datetime import datetime

class ContactCreate(BaseModel):
    name: str = Field(..., min_length=1)
    phone: str = Field(..., min_length=4)
    email: Optional[str] = None
    relationship: str = "Family"
    priority: int = Field(default=1, ge=1, le=5)
    enabled: bool = True

class ContactUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    relationship: Optional[str] = None
    priority: Optional[int] = Field(default=None, ge=1, le=5)
    enabled: Optional[bool] = None

class ContactResponse(BaseModel):
    id: str
    user_id: str
    name: str
    phone: str
    email: Optional[str] = None
    relationship: str
    priority: int
    enabled: bool
    created_at: datetime
    updated_at: datetime
