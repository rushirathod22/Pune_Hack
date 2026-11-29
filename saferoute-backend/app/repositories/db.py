import sqlite3
import os
from contextlib import contextmanager
from app.config import settings

DB_FILE = "saferoute.db"

def init_db():
    """Initializes SQLite database tables matching the PRD specification."""
    with get_connection() as conn:
        cursor = conn.cursor()
        
        # 1. Profiles
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS profiles (
                id TEXT PRIMARY KEY,
                display_name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                phone TEXT,
                preferred_language TEXT DEFAULT 'en',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)
        
        # 2. Trusted Contacts
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS trusted_contacts (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                name TEXT NOT NULL,
                phone TEXT NOT NULL,
                email TEXT,
                relationship TEXT DEFAULT 'Family',
                priority INTEGER NOT NULL DEFAULT 1,
                enabled INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES profiles (id)
            )
        """)
        
        # 3. Journeys
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS journeys (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                origin_lat REAL NOT NULL,
                origin_lng REAL NOT NULL,
                origin_label TEXT,
                destination_lat REAL NOT NULL,
                destination_lng REAL NOT NULL,
                destination_label TEXT NOT NULL,
                selected_route_id TEXT,
                distance_km REAL,
                estimated_duration_mins INTEGER,
                status TEXT NOT NULL DEFAULT 'PLANNED',
                started_at TEXT,
                ended_at TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES profiles (id)
            )
        """)
        
        # 4. Emergency Events
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS emergency_events (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                journey_id TEXT,
                trigger_type TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'TRIGGERED',
                notes TEXT,
                started_at TEXT NOT NULL,
                escalated_at TEXT,
                resolved_at TEXT,
                resolution_reason TEXT,
                FOREIGN KEY (user_id) REFERENCES profiles (id),
                FOREIGN KEY (journey_id) REFERENCES journeys (id)
            )
        """)
        
        # 5. Location Updates
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS location_updates (
                id TEXT PRIMARY KEY,
                journey_id TEXT,
                emergency_id TEXT,
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                accuracy_meters REAL DEFAULT 10.0,
                speed_mps REAL,
                heading REAL,
                recorded_at TEXT NOT NULL,
                FOREIGN KEY (journey_id) REFERENCES journeys (id),
                FOREIGN KEY (emergency_id) REFERENCES emergency_events (id)
            )
        """)
        
        # 6. Emergency Attempts
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS emergency_attempts (
                id TEXT PRIMARY KEY,
                emergency_id TEXT NOT NULL,
                contact_id TEXT,
                attempt_type TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'INITIATED',
                details TEXT,
                provider_reference TEXT,
                started_at TEXT NOT NULL,
                completed_at TEXT,
                FOREIGN KEY (emergency_id) REFERENCES emergency_events (id),
                FOREIGN KEY (contact_id) REFERENCES trusted_contacts (id)
            )
        """)
        
        # 7. Sharing Sessions
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS sharing_sessions (
                id TEXT PRIMARY KEY,
                emergency_id TEXT NOT NULL,
                token_hash TEXT NOT NULL UNIQUE,
                access_scope TEXT NOT NULL DEFAULT 'TRUSTED_CONTACT_READ_ONLY',
                expires_at TEXT NOT NULL,
                revoked_at TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY (emergency_id) REFERENCES emergency_events (id)
            )
        """)
        
        # 8. User Preferences
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS user_preferences (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                preference_key TEXT NOT NULL,
                preference_value TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                UNIQUE(user_id, preference_key),
                FOREIGN KEY (user_id) REFERENCES profiles (id)
            )
        """)

        # 9. Community Hazard Reports (with expiry and moderation)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS community_reports (
                id TEXT PRIMARY KEY,
                category TEXT NOT NULL,
                description TEXT NOT NULL,
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                area_label TEXT,
                severity INTEGER NOT NULL DEFAULT 3,
                verifications_count INTEGER NOT NULL DEFAULT 1,
                status TEXT NOT NULL DEFAULT 'ACTIVE',
                expires_at TEXT NOT NULL,
                created_at TEXT NOT NULL,
                resolved_at TEXT
            )
        """)
        
        # Seed default demo profile if not present
        cursor.execute("SELECT id FROM profiles WHERE id = 'usr_demo_user_123'")
        if not cursor.fetchone():
            now_iso = "2026-11-28T16:00:00Z"
            cursor.execute("""
                INSERT INTO profiles (id, display_name, email, phone, preferred_language, created_at, updated_at)
                VALUES ('usr_demo_user_123', 'Priya Sharma', 'priya.sathi.demo@example.com', '+91 98765 43210', 'en', ?, ?)
            """, (now_iso, now_iso))
            
            # Seed 2 default demo trusted contacts
            cursor.execute("""
                INSERT INTO trusted_contacts (id, user_id, name, phone, email, relationship, priority, enabled, created_at, updated_at)
                VALUES ('cnt_parent_01', 'usr_demo_user_123', 'Primary Emergency Contact', '+91 9545696585', 'parent.emergency@example.com', 'Parent', 1, 1, ?, ?)
            """, (now_iso, now_iso))
            
            cursor.execute("""
                INSERT INTO trusted_contacts (id, user_id, name, phone, email, relationship, priority, enabled, created_at, updated_at)
                VALUES ('cnt_friend_02', 'usr_demo_user_123', 'Ananya Verma (Friend)', '+91 98765 43212', 'ananya.v@example.com', 'Friend', 2, 1, ?, ?)
            """, (now_iso, now_iso))
        else:
            # Ensure existing local DB uses the updated primary emergency number
            cursor.execute("""
                UPDATE trusted_contacts
                SET phone = '+91 9545696585'
                WHERE id = 'cnt_parent_01' AND phone = '+91 98765 43211'
            """)

        # Seed anonymized community reports if empty
        cursor.execute("SELECT COUNT(*) as c FROM community_reports")
        if cursor.fetchone()["c"] == 0:
            now_iso = "2026-11-28T10:00:00Z"
            exp_iso = "2026-12-28T10:00:00Z"
            cursor.execute("""
                INSERT INTO community_reports (id, category, description, latitude, longitude, area_label, severity, verifications_count, status, expires_at, created_at)
                VALUES
                ('rep_001', 'POOR_LIGHTING', 'Streetlights out along 200m stretch near Metro Exit B', 12.9742, 77.6051, 'MG Road Metro Exit B', 4, 7, 'VERIFIED', ?, ?),
                ('rep_002', 'BROKEN_FOOTPATH', 'Damaged pedestrian footpath forcing walkers onto main road', 12.9685, 77.6120, 'Richmond Circle', 3, 4, 'ACTIVE', ?, ?),
                ('rep_003', 'POOR_LIGHTING', 'Dark alley behind bus shelter; civic repair completed', 12.9361, 77.6225, 'Koramangala Water Tank', 4, 9, 'RESOLVED', ?, ?)
            """, (exp_iso, now_iso, exp_iso, now_iso, exp_iso, now_iso))

        conn.commit()

@contextmanager
def get_connection():
    """Provides a transactional database connection."""
    conn = sqlite3.connect(DB_FILE, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()
