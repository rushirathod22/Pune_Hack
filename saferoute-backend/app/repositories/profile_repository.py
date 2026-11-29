from typing import Optional
from datetime import datetime
from app.repositories.db import get_connection
from app.models.entities import Profile
from app.schemas.profile_schema import ProfileUpdate

class ProfileRepository:
    @staticmethod
    def get_by_id(user_id: str) -> Optional[Profile]:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM profiles WHERE id = ?", (user_id,))
            row = cursor.fetchone()
            if not row:
                return None
            return Profile(
                id=row["id"],
                display_name=row["display_name"],
                email=row["email"],
                phone=row["phone"],
                preferred_language=row["preferred_language"],
                created_at=datetime.fromisoformat(row["created_at"]),
                updated_at=datetime.fromisoformat(row["updated_at"]),
            )

    @staticmethod
    def update(user_id: str, data: ProfileUpdate) -> Optional[Profile]:
        profile = ProfileRepository.get_by_id(user_id)
        if not profile:
            return None
            
        new_name = data.display_name if data.display_name is not None else profile.display_name
        new_phone = data.phone if data.phone is not None else profile.phone
        new_lang = data.preferred_language if data.preferred_language is not None else profile.preferred_language
        now_iso = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                UPDATE profiles
                SET display_name = ?, phone = ?, preferred_language = ?, updated_at = ?
                WHERE id = ?
            """, (new_name, new_phone, new_lang, now_iso, user_id))
            conn.commit()
            
        return ProfileRepository.get_by_id(user_id)
