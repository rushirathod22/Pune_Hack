from typing import Optional
from pydantic import BaseModel, EmailStr
from datetime import datetime

class ProfileUpdate(BaseModel):
    display_name: Optional[str] = None
    phone: Optional[str] = None
    preferred_language: Optional[str] = None

class ProfileResponse(BaseModel):
    id: str
    display_name: str
    email: str
    phone: Optional[str] = None
    preferred_language: str
    created_at: datetime
    updated_at: datetime
