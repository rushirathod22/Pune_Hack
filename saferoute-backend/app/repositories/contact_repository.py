import uuid
from typing import List, Optional
from datetime import datetime
from app.repositories.db import get_connection
from app.models.entities import TrustedContact
from app.schemas.contact_schema import ContactCreate, ContactUpdate

class ContactRepository:
    @staticmethod
    def list_by_user(user_id: str) -> List[TrustedContact]:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM trusted_contacts
                WHERE user_id = ?
                ORDER BY priority ASC, created_at ASC
            """, (user_id,))
            rows = cursor.fetchall()
            return [
                TrustedContact(
                    id=row["id"],
                    user_id=row["user_id"],
                    name=row["name"],
                    phone=row["phone"],
                    email=row["email"],
                    relationship=row["relationship"],
                    priority=row["priority"],
                    enabled=bool(row["enabled"]),
                    created_at=datetime.fromisoformat(row["created_at"]),
                    updated_at=datetime.fromisoformat(row["updated_at"]),
                )
                for row in rows
            ]

    @staticmethod
    def get_by_id(contact_id: str) -> Optional[TrustedContact]:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM trusted_contacts WHERE id = ?", (contact_id,))
            row = cursor.fetchone()
            if not row:
                return None
            return TrustedContact(
                id=row["id"],
                user_id=row["user_id"],
                name=row["name"],
                phone=row["phone"],
                email=row["email"],
                relationship=row["relationship"],
                priority=row["priority"],
                enabled=bool(row["enabled"]),
                created_at=datetime.fromisoformat(row["created_at"]),
                updated_at=datetime.fromisoformat(row["updated_at"]),
            )

    @staticmethod
    def create(user_id: str, data: ContactCreate) -> TrustedContact:
        contact_id = str(uuid.uuid4())
        now_iso = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO trusted_contacts
                (id, user_id, name, phone, email, relationship, priority, enabled, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                contact_id,
                user_id,
                data.name,
                data.phone,
                data.email,
                data.relationship,
                data.priority,
                1 if data.enabled else 0,
                now_iso,
                now_iso,
            ))
            conn.commit()
            
        return ContactRepository.get_by_id(contact_id)

    @staticmethod
    def update(contact_id: str, user_id: str, data: ContactUpdate) -> Optional[TrustedContact]:
        existing = ContactRepository.get_by_id(contact_id)
        if not existing or existing.user_id != user_id:
            return None
            
        new_name = data.name if data.name is not None else existing.name
        new_phone = data.phone if data.phone is not None else existing.phone
        new_email = data.email if data.email is not None else existing.email
        new_rel = data.relationship if data.relationship is not None else existing.relationship
        new_prio = data.priority if data.priority is not None else existing.priority
        new_enabled = data.enabled if data.enabled is not None else existing.enabled
        now_iso = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                UPDATE trusted_contacts
                SET name = ?, phone = ?, email = ?, relationship = ?, priority = ?, enabled = ?, updated_at = ?
                WHERE id = ? AND user_id = ?
            """, (
                new_name,
                new_phone,
                new_email,
                new_rel,
                new_prio,
                1 if new_enabled else 0,
                now_iso,
                contact_id,
                user_id
            ))
            conn.commit()
            
        return ContactRepository.get_by_id(contact_id)

    @staticmethod
    def delete(contact_id: str, user_id: str) -> bool:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                DELETE FROM trusted_contacts WHERE id = ? AND user_id = ?
            """, (contact_id, user_id))
            conn.commit()
            return cursor.rowcount > 0
