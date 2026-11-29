# SafeRoute Sathi — Technical Decision Records (ADR)

---

## ADR-001: Mobile Framework Selection
- **Status:** Accepted
- **Decision:** Use **React Native with Expo** (TypeScript).
- **Rationale:** 
  - Cross-platform Android-first build capability.
  - Native sensor access via `expo-sensors` (accelerometer, gyroscope) without bridging boilerplate.
  - Native location tracking via `expo-location` with configurable accuracy and background support.
  - Rapid UI iteration with modern component libraries and high-contrast styling.

---

## ADR-002: Backend Framework Selection
- **Status:** Accepted
- **Decision:** Use **FastAPI (Python 3.11)** with Pydantic v2.
- **Rationale:**
  - High performance asynchronous execution (`async`/`await`).
  - Native OpenAPI/Swagger generation for all endpoints.
  - Strong typing and schema validation preventing malformed location or telemetry injection.
  - Seamless integration with AI tool frameworks, NumPy/math routines, and async HTTP clients (`httpx`).

---

## ADR-003: Database Persistence Dual-Mode Architecture
- **Status:** Accepted
- **Decision:** Implement a **Repository Pattern** supporting both **Supabase PostgreSQL** and **SQLite Local Mode**.
- **Rationale:**
  - For production and cloud deployment, Supabase provides PostgreSQL, Auth, and Row-Level Security.
  - For local development, automated testing, and zero-credential offline evaluation, SQLite provides identical relational schema semantics without requiring external cloud accounts or paid resources.
  - Switched transparently via the `DATABASE_URL` environment variable.

---

## ADR-004: Mapping, Geocoding, and Routing Infrastructure
- **Status:** Accepted
- **Decision:** Use **OpenStreetMap (OSM)**, **OSRM (Open Source Routing Machine)**, **Nominatim**, and **Overpass API**.
- **Rationale:**
  - $100\%$ free and open data without paid API keys (avoids Google Maps Platform credit card billing).
  - OSRM provides multi-route geometries, distances, and duration calculations.
  - Nominatim handles address lookup respecting the 1-req/sec user-agent policy.
  - Overpass API queries real nearby police stations (`amenity=police`) and hospitals (`amenity=hospital`) within dynamic radiuses.

---

## ADR-005: Outbound Telephony & AI Voice in India
- **Status:** Accepted
- **Decision:** Rely on **In-Browser Web Speech API + WebRTC Audio/Video + Simulation Screen** rather than Twilio Outbound Voice.
- **Rationale:**
  - Twilio trials block outbound calling originating from or terminating to Indian (+91) numbers under TRAI/telecom restrictions without enterprise identity documentation.
  - SafeRoute Sathi implements:
    1. A live trusted-contact web dashboard where the contact talks directly to the AI agent via browser speech synthesis and recognition.
    2. A point-to-point WebRTC voice/video connection directly between user and trusted contact.
    3. An outbound telephony adapter with a clearly labeled simulation mode that demonstrates how a telephony gateway triggers when production credentials are configured.

---

## ADR-006: AI Agent Architecture & Tool Execution
- **Status:** Accepted
- **Decision:** Decoupled **Tool-Based Agent** supporting Google Gemini API with deterministic fallback.
- **Rationale:**
  - The AI agent must never guess or fabricate safety facts.
  - The agent is restricted to an authorized Pydantic tool registry (`get_emergency_status`, `get_latest_location`, `get_journey_details`, `get_nearby_assistance`, `request_escalation`).
  - If the Gemini API key is unset or rate-limited, the system falls back to a deterministic rule-based ReAct agent that produces identical factual responses without breaking the emergency workflow.

---

## ADR-007: Motion Detection & Gesture Triggering
- **Status:** Accepted
- **Decision:** Multi-sample windowed acceleration magnitude ($a = \sqrt{a_x^2 + a_y^2 + a_z^2}$) with peak count verification and a $5$-second user grace screen.
- **Rationale:**
  - A single sudden movement (e.g. dropping a phone) would trigger false alarms with simple thresholding.
  - The algorithm checks for $3$ directional reversals exceeding $25\text{ m/s}^2$ within $1.5$ seconds, followed by an immediate visual and haptic warning with a 5-second countdown to cancel.
