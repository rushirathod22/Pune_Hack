# SafeRoute Sathi — System Architecture

**Document Version:** 1.0  
**Status:** Approved  
**Author:** Engineering Team  

---

## 1. Executive Summary & Vision

**SafeRoute Sathi** is an intelligent, privacy-conscious journey companion and emergency orchestration system designed primarily for lone commuters, students, and women traveling alone. Rather than operating merely as a reactive panic button or passive location tracker, SafeRoute Sathi unifies:
1. Contextual route intelligence with preference-weighted ranking.
2. Active journey monitoring with GPS checkpoint tracking.
3. Discreet, motion-based emergency activation (accelerometer shake detection with duplicate prevention and sensitivity thresholds).
4. A deterministic backend emergency state machine that coordinates notifications, escalation, and location distribution.
5. An AI emergency communication agent with strictly scoped tool execution to interact with trusted contacts via voice and text.
6. A secure, time-bounded trusted-contact web dashboard featuring real-time telemetry, escalation actions, nearby assistance discovery, and optional WebRTC voice/video connection.

> [!IMPORTANT]
> SafeRoute Sathi does **not** guarantee route safety, predict personal danger with absolute certainty, or replace official emergency response services (such as 112 / 911). It is an intelligent coordination layer and trusted-contact companion.

---

## 2. High-Level System Architecture

The system is decomposed into three deployable tiers and multiple decoupled domain services:

```mermaid
flowchart TD
    subgraph MobileApp["Mobile Application (React Native / Expo)"]
        UI["Mobile UI / Screens"]
        MotionEngine["Gesture Engine (Accelerometer)"]
        LocationTracker["Location Service (GPS Updates)"]
        Storage["Local Secure Store"]
    end

    subgraph BackendAPI["Backend Core (FastAPI / Python)"]
        API["REST & WebSocket Gateway"]
        EmergencyOrchestrator["Deterministic Emergency Orchestrator"]
        RouteService["Route Intelligence Service"]
        LocationService["Location Pipeline"]
        SharingService["Sharing & Token Manager"]
        AssistanceService["Nearby Assistance Service"]
        AIAgentEngine["AI Communication Agent (Tool Scoped)"]
    end

    subgraph ExternalServices["External Infrastructure & Open Data"]
        OSRM["OSRM / OpenStreetMap Engine"]
        Overpass["OSM Overpass API (Help Points)"]
        Nominatim["Nominatim Geocoding"]
        GeminiAPI["Gemini AI / Fallback Provider"]
        SupabaseDB["Supabase PostgreSQL (RLS / Auth)"]
    end

    subgraph WebDashboard["Trusted-Contact Web Dashboard (React / Vite)"]
        DashboardUI["Emergency Telemetry UI"]
        MapDisplay["Live Leaflet / OSM Map"]
        AIVoiceChat["AI Voice & Text Interface"]
        WebRTCClient["WebRTC Audio/Video Connection"]
    end

    UI --> API
    MotionEngine --> UI
    LocationTracker --> API
    API --> EmergencyOrchestrator
    API --> RouteService
    API --> LocationService
    API --> SharingService
    API --> AIAgentEngine
    API --> AssistanceService

    RouteService --> OSRM
    RouteService --> Nominatim
    AssistanceService --> Overpass
    AIAgentEngine --> GeminiAPI
    EmergencyOrchestrator --> SupabaseDB
    SharingService --> SupabaseDB

    WebDashboard --> API
    DashboardUI --> AIVoiceChat
    DashboardUI --> MapDisplay
    DashboardUI --> WebRTCClient
```

---

## 3. Subsystem Architectural Breakdown

### A. Mobile Application (`saferoute-mobile`)
- **Framework:** Expo (React Native) with TypeScript.
- **Navigation:** Expo Router / React Navigation with structured stack and tabs.
- **Styling:** Mobile-first, high-contrast, accessible design system.
- **Sensors & Hardware:**
  - `expo-sensors`: Accelerometer subscription with moving variance/standard deviation filter, magnitude threshold calculation ($a = \sqrt{x^2 + y^2 + z^2}$), peak counter, trigger cooldown, and false-positive prevention.
  - `expo-location`: Foreground and background location updates with batching and low-power interval optimization.
  - Haptic feedback & local notifications.
- **Fallbacks:** Visual emergency trigger button with press-and-hold confirmation to prevent accidental activation.

### B. Route Intelligence Service (`RouteService`)
- **Routing Engine:** OpenStreetMap road network via OSRM (Open Source Routing Machine).
- **Geocoding:** Nominatim reverse and forward geocoding respecting standard rate and User-Agent policies.
- **Ranking Engine:** Transparent, deterministic scoring model:
  $$Score = w_{dist} \cdot S_{dist} + w_{light} \cdot S_{light} + w_{activity} \cdot S_{activity} + w_{transit} \cdot S_{transit}$$
  - Clearly indicates whenever live lighting or street-activity contextual data is estimated or unverified.
  - Never fabricates safety predictions.
- **Route Explanation:** Structured deterministic explanations with optional LLM narrative synthesis strictly grounded in verified metrics.

### C. Deterministic Emergency Orchestrator (`EmergencyOrchestrator`)
- **State Machine:**
  - `TRIGGERED`: Event initiated via gesture or UI button. Duplicate triggers within cooldown window ($30$ seconds) are deduplicated.
  - `VALIDATING`: System polls for latest high-accuracy GPS fix.
  - `DISPATCHING`: Secure sharing token created; contact communication records initiated.
  - `ESCALATED`: Secondary contacts alerted or assistance broadcast initiated if unacknowledged within threshold.
  - `RESOLVED`: Explicit user or authorized pin resolution.
  - `CANCELLED`: User triggered false-alarm cancellation within grace window.
- **Non-Reliance on LLM:** All state transitions are deterministic, audited in PostgreSQL/SQLite, and execute reliably even if AI models fail or are disabled.

```mermaid
stateDiagram-v2
    [*] --> TRIGGERED : Shake / Button Trigger
    TRIGGERED --> CANCELLED : User Cancels (Grace Period)
    TRIGGERED --> VALIDATING : Grace Period Elapsed
    VALIDATING --> DISPATCHING : Location Locked
    DISPATCHING --> ESCALATED : Escalation Timeout / Manual Escalate
    DISPATCHING --> RESOLVED : User / Contact Resolves
    ESCALATED --> RESOLVED : Authorized Resolution
    RESOLVED --> [*]
    CANCELLED --> [*]
```

### D. AI Emergency Communication Agent (`AIAgent`)
- **Pattern:** Strict Tool-Use (ReAct / Function Calling) over unrestricted generative output.
- **Persona:** Calm, objective, concise, identity-transparent ("I am Sathi, an AI assistant coordinating for..."). Never impersonates the user. Never hallucinates emergency actions.
- **Authorized Tools:**
  1. `get_emergency_status(emergency_id)`: Fetches verified status, started timestamp, trigger mode.
  2. `get_latest_location(emergency_id)`: Fetches latitude, longitude, reverse-geocoded address, accuracy, timestamp.
  3. `get_journey_details(journey_id)`: Fetches origin, destination, planned ETA.
  4. `get_contact_status(emergency_id)`: Lists contact attempts and acknowledgment status.
  5. `request_escalation(emergency_id, reason)`: Validates and transitions orchestrator to ESCALATED.
  6. `get_nearby_assistance(lat, lng, radius)`: Queries Overpass API for verified police stations and hospitals.
  7. `request_user_connection(emergency_id)`: Initiates WebRTC handshake request to user device.

### E. Trusted-Contact Web Dashboard (`saferoute-web`)
- **Framework:** React 19 + TypeScript + Vite.
- **Map:** Leaflet / OpenStreetMap full-screen live view with real-time marker updates, route trajectory breadcrumbs, and accuracy circle.
- **Access Control:** Scoped, cryptographically secure sharing tokens (`/sharing/{token}`) with expiry and revocation.
- **Interaction:**
  - Emergency telemetry cards (Timestamp, Accuracy, Battery/Signal if available).
  - Web Speech synthesis and recognition for voice conversation with AI Agent.
  - Escalation trigger button with double-confirmation modal.
  - Nearby verified police and healthcare facilities with routing directions.
  - WebRTC in-browser audio/video connection room.

### F. Data & Persistence Layer
- **Dual-Mode Repository Pattern:**
  - Production: Supabase PostgreSQL with strict Row Level Security (RLS) policies.
  - Local / Standalone: Fast, self-contained SQLite backend repository requiring zero third-party setup for offline evaluation and CI testing.
- **Entity Schema:** `profiles`, `trusted_contacts`, `journeys`, `location_updates`, `emergency_events`, `emergency_attempts`, `sharing_sessions`, `user_preferences`.

---

## 4. Sequence Diagrams

### Complete Emergency Workflow Sequence
```mermaid
sequenceDiagram
    autonumber
    actor User as Mobile User
    participant Mobile as Mobile App
    participant Sensor as Accelerometer
    participant Backend as FastAPI Backend
    participant DB as Database (Supabase/SQLite)
    participant Agent as AI Agent
    actor Contact as Trusted Contact (Web)

    User->>Mobile: Starts Journey (Origin -> Destination)
    Mobile->>Backend: POST /api/v1/journeys (Start)
    Backend->>DB: Record journey (IN_PROGRESS)

    loop Every 15 seconds
        Mobile->>Backend: POST /api/v1/journeys/{id}/location
        Backend->>DB: Insert location_updates
    end

    User->>Sensor: Vigorous Shake Gesture (Threshold Exceeded)
    Sensor->>Mobile: Trigger Event Detected
    Mobile->>Mobile: Haptic pulse + 5s Cancellation Grace Screen
    Note over Mobile: If not cancelled by user:
    Mobile->>Backend: POST /api/v1/emergencies (trigger_type='GESTURE_SHAKE')
    Backend->>DB: Insert emergency_events (status='TRIGGERED')
    Backend->>Backend: Generate Secure Sharing Token (SHA-256 hash stored)
    Backend->>DB: Insert sharing_sessions (expires_in=2h)
    Backend->>DB: Create emergency_attempts for Contacts

    Contact->>Backend: GET /api/v1/sharing/{token}
    Backend-->>Contact: Telemetry Data (Status, Latest Location, Journey)
    
    Contact->>Agent: "Where is she right now? What happened?"
    Agent->>Backend: Tool Call: get_latest_location()
    Backend-->>Agent: Lat/Lng + Timestamp + Geocoded Address
    Agent-->>Contact: Factual Voice & Text Response
    
    Contact->>Backend: POST /api/v1/emergencies/{id}/escalate
    Backend->>DB: Update emergency status to ESCALATED
    Backend-->>Mobile: Push Status Update (WebSocket / Sync)
```
