# SafeRoute Sathi — Database Schema Specification

**Engine Target:** PostgreSQL 15+ (Supabase) / SQLite 3 (Local Development Mode)  
**Schema Version:** 1.0.0  

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    PROFILES ||--o{ TRUSTED_CONTACTS : "configures"
    PROFILES ||--o{ JOURNEYS : "creates"
    PROFILES ||--o{ EMERGENCY_EVENTS : "triggers"
    PROFILES ||--o{ USER_PREFERENCES : "sets"
    JOURNEYS ||--o{ LOCATION_UPDATES : "tracks"
    JOURNEYS ||--o{ EMERGENCY_EVENTS : "contextualizes"
    EMERGENCY_EVENTS ||--o{ EMERGENCY_ATTEMPTS : "dispatches"
    EMERGENCY_EVENTS ||--o{ SHARING_SESSIONS : "authorizes"
    EMERGENCY_EVENTS ||--o{ LOCATION_UPDATES : "captures"

    PROFILES {
        uuid id PK
        text display_name
        text email
        text phone
        text preferred_language
        timestamptz created_at
        timestamptz updated_at
    }

    TRUSTED_CONTACTS {
        uuid id PK
        uuid user_id FK
        text name
        text phone
        text email
        text relationship
        int priority
        boolean enabled
        timestamptz created_at
        timestamptz updated_at
    }

    JOURNEYS {
        uuid id PK
        uuid user_id FK
        double origin_lat
        double origin_lng
        text origin_label
        double destination_lat
        double destination_lng
        text destination_label
        text selected_route_id
        double distance_km
        int estimated_duration_mins
        text status
        timestamptz started_at
        timestamptz ended_at
        timestamptz created_at
    }

    LOCATION_UPDATES {
        uuid id PK
        uuid journey_id FK
        uuid emergency_id FK
        double latitude
        double longitude
        double accuracy_meters
        double speed_mps
        double heading
        timestamptz recorded_at
    }

    EMERGENCY_EVENTS {
        uuid id PK
        uuid user_id FK
        uuid journey_id FK
        text trigger_type
        text status
        text notes
        timestamptz started_at
        timestamptz escalated_at
        timestamptz resolved_at
        text resolution_reason
    }

    EMERGENCY_ATTEMPTS {
        uuid id PK
        uuid emergency_id FK
        uuid contact_id FK
        text attempt_type
        text status
        text details
        text provider_reference
        timestamptz started_at
        timestamptz completed_at
    }

    SHARING_SESSIONS {
        uuid id PK
        uuid emergency_id FK
        text token_hash
        text access_scope
        timestamptz expires_at
        timestamptz revoked_at
        timestamptz created_at
    }

    USER_PREFERENCES {
        uuid id PK
        uuid user_id FK
        text preference_key
        jsonb preference_value
        timestamptz updated_at
    }
```

---

## 2. PostgreSQL / Supabase DDL Migration Script

```sql
-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    preferred_language TEXT DEFAULT 'en',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Trusted Contacts Table
CREATE TABLE IF NOT EXISTS trusted_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    relationship TEXT DEFAULT 'Family',
    priority INTEGER NOT NULL DEFAULT 1 CHECK (priority >= 1 AND priority <= 5),
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_contacts_user_id ON trusted_contacts(user_id);

-- 3. Journeys Table
CREATE TABLE IF NOT EXISTS journeys (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    origin_lat DOUBLE PRECISION NOT NULL,
    origin_lng DOUBLE PRECISION NOT NULL,
    origin_label TEXT,
    destination_lat DOUBLE PRECISION NOT NULL,
    destination_lng DOUBLE PRECISION NOT NULL,
    destination_label TEXT NOT NULL,
    selected_route_id TEXT,
    distance_km DOUBLE PRECISION,
    estimated_duration_mins INTEGER,
    status TEXT NOT NULL DEFAULT 'PLANNED' CHECK (status IN ('PLANNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_journeys_user_id ON journeys(user_id);
CREATE INDEX IF NOT EXISTS idx_journeys_status ON journeys(status);

-- 4. Emergency Events Table
CREATE TABLE IF NOT EXISTS emergency_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    journey_id UUID REFERENCES journeys(id) ON DELETE SET NULL,
    trigger_type TEXT NOT NULL CHECK (trigger_type IN ('GESTURE_SHAKE', 'MANUAL_BUTTON', 'SYSTEM_TIMEOUT', 'FALL_DETECTED')),
    status TEXT NOT NULL DEFAULT 'TRIGGERED' CHECK (status IN ('TRIGGERED', 'VALIDATING', 'DISPATCHING', 'ESCALATED', 'RESOLVED', 'CANCELLED')),
    notes TEXT,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    escalated_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    resolution_reason TEXT
);
CREATE INDEX IF NOT EXISTS idx_emergencies_user_id ON emergency_events(user_id);
CREATE INDEX IF NOT EXISTS idx_emergencies_status ON emergency_events(status);

-- 5. Location Updates Table
CREATE TABLE IF NOT EXISTS location_updates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    journey_id UUID REFERENCES journeys(id) ON DELETE CASCADE,
    emergency_id UUID REFERENCES emergency_events(id) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    accuracy_meters DOUBLE PRECISION DEFAULT 10.0,
    speed_mps DOUBLE PRECISION,
    heading DOUBLE PRECISION,
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_loc_journey_id ON location_updates(journey_id);
CREATE INDEX IF NOT EXISTS idx_loc_emergency_id ON location_updates(emergency_id);
CREATE INDEX IF NOT EXISTS idx_loc_recorded_at ON location_updates(recorded_at DESC);

-- 6. Emergency Attempts Table
CREATE TABLE IF NOT EXISTS emergency_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    emergency_id UUID NOT NULL REFERENCES emergency_events(id) ON DELETE CASCADE,
    contact_id UUID REFERENCES trusted_contacts(id) ON DELETE SET NULL,
    attempt_type TEXT NOT NULL CHECK (attempt_type IN ('WEB_DASHBOARD_LINK', 'SIMULATED_CALL', 'SMS_NOTIFICATION', 'WEBRTC_REQUEST')),
    status TEXT NOT NULL DEFAULT 'INITIATED' CHECK (status IN ('INITIATED', 'SENT', 'DELIVERED', 'ACKNOWLEDGED', 'FAILED')),
    details TEXT,
    provider_reference TEXT,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_attempts_emergency_id ON emergency_attempts(emergency_id);

-- 7. Sharing Sessions Table
CREATE TABLE IF NOT EXISTS sharing_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    emergency_id UUID NOT NULL REFERENCES emergency_events(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    access_scope TEXT NOT NULL DEFAULT 'TRUSTED_CONTACT_READ_ONLY',
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sharing_token_hash ON sharing_sessions(token_hash);

-- 8. User Preferences Table
CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    preference_key TEXT NOT NULL,
    preference_value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, preference_key)
);
```

---

## 3. Row Level Security (RLS) Policies

All tables have RLS enabled to prevent unauthorized cross-user access:

```sql
-- Enable RLS on all core tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE trusted_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE journeys ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE location_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE sharing_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Profiles: Users manage their own profile
CREATE POLICY "Users view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Trusted Contacts: Users manage their own contacts
CREATE POLICY "Users manage own contacts" ON trusted_contacts FOR ALL USING (auth.uid() = user_id);

-- Journeys: Users manage their own journeys
CREATE POLICY "Users manage own journeys" ON journeys FOR ALL USING (auth.uid() = user_id);

-- Emergency Events: Users view/modify their own events
CREATE POLICY "Users manage own emergencies" ON emergency_events FOR ALL USING (auth.uid() = user_id);

-- Location Updates: Users insert/view their own updates
CREATE POLICY "Users manage own locations" ON location_updates FOR ALL USING (
    journey_id IN (SELECT id FROM journeys WHERE user_id = auth.uid()) OR
    emergency_id IN (SELECT id FROM emergency_events WHERE user_id = auth.uid())
);

-- User Preferences: Users manage own preferences
CREATE POLICY "Users manage own preferences" ON user_preferences FOR ALL USING (auth.uid() = user_id);
```
