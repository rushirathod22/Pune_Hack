import secrets
import hashlib
from datetime import datetime, timedelta

def generate_emergency_token() -> str:
    """Generates a high-entropy cryptographically secure URL-safe string."""
    return secrets.token_urlsafe(32)

def hash_token(token: str) -> str:
    """Computes SHA-256 hash of a sharing token for secure storage."""
    return hashlib.sha256(token.encode("utf-8")).hexdigest()

def verify_token(token: str, stored_hash: str) -> bool:
    """Constant-time verification of raw token against stored SHA-256 hash."""
    computed_hash = hash_token(token)
    return secrets.compare_digest(computed_hash, stored_hash)

def calculate_token_expiration(hours: int = 2) -> datetime:
    """Returns expiration timestamp offset from UTC now."""
    return datetime.utcnow() + timedelta(hours=hours)
