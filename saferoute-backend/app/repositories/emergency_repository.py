import uuid
from typing import List, Optional, Tuple
from datetime import datetime, timedelta
from app.repositories.db import get_connection
from app.models.entities import EmergencyEvent, EmergencyAttempt, SharingSession
from app.models.enums import EmergencyStatus, EmergencyTriggerType, AttemptType, AttemptStatus
from app.security.sharing_tokens import generate_emergency_token, hash_token, calculate_token_expiration

class EmergencyRepository:
    @staticmethod
    def get_active_emergency_for_user(user_id: str, cooldown_seconds: int = 30) -> Optional[EmergencyEvent]:
        """
        Finds any ongoing emergency for the user triggered within cooldown_seconds
        or currently non-resolved to prevent duplicate rapid trigger flooding.
        """
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM emergency_events
                WHERE user_id = ? AND status NOT IN ('RESOLVED', 'CANCELLED')
                ORDER BY started_at DESC
                LIMIT 1
            """, (user_id,))
            row = cursor.fetchone()
            if not row:
                return None
            return EmergencyEvent(
                id=row["id"],
                user_id=row["user_id"],
                journey_id=row["journey_id"],
                trigger_type=EmergencyTriggerType(row["trigger_type"]),
                status=EmergencyStatus(row["status"]),
                notes=row["notes"],
                started_at=datetime.fromisoformat(row["started_at"]),
                escalated_at=datetime.fromisoformat(row["escalated_at"]) if row["escalated_at"] else None,
                resolved_at=datetime.fromisoformat(row["resolved_at"]) if row["resolved_at"] else None,
                resolution_reason=row["resolution_reason"],
            )

    @staticmethod
    def create(
        user_id: str,
        trigger_type: EmergencyTriggerType,
        journey_id: Optional[str] = None,
        notes: Optional[str] = None
    ) -> EmergencyEvent:
        event_id = str(uuid.uuid4())
        now_iso = datetime.utcnow().isoformat()
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO emergency_events
                (id, user_id, journey_id, trigger_type, status, notes, started_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (
                event_id,
                user_id,
                journey_id,
                trigger_type.value,
                EmergencyStatus.TRIGGERED.value,
                notes,
                now_iso
            ))
            conn.commit()
            
        return EmergencyRepository.get_by_id(event_id)

    @staticmethod
    def get_by_id(emergency_id: str) -> Optional[EmergencyEvent]:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM emergency_events WHERE id = ?", (emergency_id,))
            row = cursor.fetchone()
            if not row:
                return None
            return EmergencyEvent(
                id=row["id"],
                user_id=row["user_id"],
                journey_id=row["journey_id"],
                trigger_type=EmergencyTriggerType(row["trigger_type"]),
                status=EmergencyStatus(row["status"]),
                notes=row["notes"],
                started_at=datetime.fromisoformat(row["started_at"]),
                escalated_at=datetime.fromisoformat(row["escalated_at"]) if row["escalated_at"] else None,
                resolved_at=datetime.fromisoformat(row["resolved_at"]) if row["resolved_at"] else None,
                resolution_reason=row["resolution_reason"],
            )

    @staticmethod
    def update_status(
        emergency_id: str,
        status: EmergencyStatus,
        reason: Optional[str] = None
    ) -> Optional[EmergencyEvent]:
        now_iso = datetime.utcnow().isoformat()
        with get_connection() as conn:
            cursor = conn.cursor()
            if status == EmergencyStatus.ESCALATED:
                cursor.execute("""
                    UPDATE emergency_events
                    SET status = ?, escalated_at = ?, notes = COALESCE(notes, '') || ' [Escalated: ' || ? || ']'
                    WHERE id = ?
                """, (status.value, now_iso, reason or 'Escalation triggered', emergency_id))
            elif status in (EmergencyStatus.RESOLVED, EmergencyStatus.CANCELLED):
                cursor.execute("""
                    UPDATE emergency_events
                    SET status = ?, resolved_at = ?, resolution_reason = ?
                    WHERE id = ?
                """, (status.value, now_iso, reason, emergency_id))
            else:
                cursor.execute("""
                    UPDATE emergency_events SET status = ? WHERE id = ?
                """, (status.value, emergency_id))
            conn.commit()
            
        return EmergencyRepository.get_by_id(emergency_id)

    @staticmethod
    def create_attempt(
        emergency_id: str,
        attempt_type: AttemptType,
        contact_id: Optional[str] = None,
        details: Optional[str] = None,
        provider_reference: Optional[str] = None
    ) -> EmergencyAttempt:
        attempt_id = str(uuid.uuid4())
        now_iso = datetime.utcnow().isoformat()
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO emergency_attempts
                (id, emergency_id, contact_id, attempt_type, status, details, provider_reference, started_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                attempt_id,
                emergency_id,
                contact_id,
                attempt_type.value,
                AttemptStatus.INITIATED.value,
                details,
                provider_reference,
                now_iso
            ))
            conn.commit()
        return EmergencyAttempt(
            id=attempt_id,
            emergency_id=emergency_id,
            contact_id=contact_id,
            attempt_type=attempt_type,
            status=AttemptStatus.INITIATED,
            details=details,
            provider_reference=provider_reference,
            started_at=datetime.fromisoformat(now_iso)
        )

    @staticmethod
    def list_attempts(emergency_id: str) -> List[EmergencyAttempt]:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM emergency_attempts
                WHERE emergency_id = ?
                ORDER BY started_at ASC
            """, (emergency_id,))
            rows = cursor.fetchall()
            return [
                EmergencyAttempt(
                    id=row["id"],
                    emergency_id=row["emergency_id"],
                    contact_id=row["contact_id"],
                    attempt_type=AttemptType(row["attempt_type"]),
                    status=AttemptStatus(row["status"]),
                    details=row["details"],
                    provider_reference=row["provider_reference"],
                    started_at=datetime.fromisoformat(row["started_at"]),
                    completed_at=datetime.fromisoformat(row["completed_at"]) if row["completed_at"] else None
                )
                for row in rows
            ]

    @staticmethod
    def create_sharing_session(emergency_id: str, hours: int = 2) -> Tuple[SharingSession, str]:
        """Creates session with hashed token and returns (session, raw_token)."""
        raw_token = generate_emergency_token()
        token_hash_str = hash_token(raw_token)
        session_id = str(uuid.uuid4())
        now = datetime.utcnow()
        expires = calculate_token_expiration(hours)
        
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO sharing_sessions
                (id, emergency_id, token_hash, access_scope, expires_at, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                session_id,
                emergency_id,
                token_hash_str,
                "TRUSTED_CONTACT_READ_ONLY",
                expires.isoformat(),
                now.isoformat()
            ))
            conn.commit()
            
        session = SharingSession(
            id=session_id,
            emergency_id=emergency_id,
            token_hash=token_hash_str,
            access_scope="TRUSTED_CONTACT_READ_ONLY",
            expires_at=expires,
            created_at=now
        )
        return session, raw_token

    @staticmethod
    def get_sharing_session_by_token_hash(token_hash_str: str) -> Optional[SharingSession]:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                SELECT * FROM sharing_sessions WHERE token_hash = ?
            """, (token_hash_str,))
            row = cursor.fetchone()
            if not row:
                return None
            return SharingSession(
                id=row["id"],
                emergency_id=row["emergency_id"],
                token_hash=row["token_hash"],
                access_scope=row["access_scope"],
                expires_at=datetime.fromisoformat(row["expires_at"]),
                revoked_at=datetime.fromisoformat(row["revoked_at"]) if row["revoked_at"] else None,
                created_at=datetime.fromisoformat(row["created_at"])
            )

    @staticmethod
    def revoke_sharing_session(session_id: str) -> bool:
        now_iso = datetime.utcnow().isoformat()
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                UPDATE sharing_sessions SET revoked_at = ? WHERE id = ?
            """, (now_iso, session_id))
            conn.commit()
            return cursor.rowcount > 0
