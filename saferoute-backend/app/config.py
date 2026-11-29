import os
from typing import List
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseModel):
    PROJECT_NAME: str = "SafeRoute Sathi Backend"
    VERSION: str = "1.0.0"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    
    # CORS
    CORS_ORIGINS: List[str] = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://localhost:3000,http://localhost:8081,http://127.0.0.1:5173"
        ).split(",")
    ]
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./saferoute.db")
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_SERVICE_KEY: str = os.getenv("SUPABASE_SERVICE_KEY", "")
    SUPABASE_JWT_SECRET: str = os.getenv("SUPABASE_JWT_SECRET", "saferoute-default-jwt-secret-dev-2026")
    
    # AI Engine
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    
    # Map & Geolocation services
    NOMINATIM_USER_AGENT: str = os.getenv("NOMINATIM_USER_AGENT", "SafeRouteSathi/1.0 (safety-hackathon-demo)")
    OSRM_BASE_URL: str = os.getenv("OSRM_BASE_URL", "https://router.project-osrm.org")
    OVERPASS_API_URL: str = os.getenv("OVERPASS_API_URL", "https://overpass-api.de/api/interpreter")
    
    # Emergency Orchestration Configuration
    EMERGENCY_SHARING_EXPIRY_HOURS: int = int(os.getenv("EMERGENCY_SHARING_EXPIRY_HOURS", "2"))
    EMERGENCY_COOLDOWN_SECONDS: int = int(os.getenv("EMERGENCY_COOLDOWN_SECONDS", "30"))
    WEB_DASHBOARD_BASE_URL: str = os.getenv("WEB_DASHBOARD_BASE_URL", "http://localhost:5173/emergency")

    # Twilio Telephony Configuration (Optional: enables real outbound PSTN calls, SMS & WhatsApp)
    TWILIO_ACCOUNT_SID: str = os.getenv("TWILIO_ACCOUNT_SID", "")
    TWILIO_AUTH_TOKEN: str = os.getenv("TWILIO_AUTH_TOKEN", "")
    TWILIO_FROM_NUMBER: str = os.getenv("TWILIO_FROM_NUMBER", "")
    TWILIO_WHATSAPP_FROM: str = os.getenv("TWILIO_WHATSAPP_FROM", "")

settings = Settings()
