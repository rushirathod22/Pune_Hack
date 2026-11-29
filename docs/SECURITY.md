# SafeRoute Sathi — Security & Privacy Architecture

**Document Version:** 1.0  
**Security Classification:** High  

---

## 1. Threat Model & Security Principles

SafeRoute Sathi handles sensitive real-time telemetry, geographic coordinates, emergency status flags, and personal contact directories. Compromise of these data points could lead to physical safety hazards, stalking, or harassment. 

We adopt the following core principles:
1. **Zero-Trust Token Boundary:** The mobile client never receives service-role keys. Contact dashboards access only scoped emergency records via high-entropy cryptographic tokens.
2. **Deterministic State Protection:** The AI agent is an advisory communication layer with strictly read-only or validated action tools. It can never alter raw database tables, execute SQL, or forge state machine transitions.
3. **Data Minimization:** Continuous location telemetry is collected only during an active journey or an emergency event. Ordinary route browsing does not persist location history.
4. **Transparent Identity:** The AI agent identifies itself unequivocally as an AI system and never impersonates the user.

---

## 2. Authentication & Authorization

### 2.1 User Authentication
- Authentication is handled by **Supabase Auth** (or local cryptographic JWT in standalone test mode).
- The client passes an `Authorization: Bearer <JWT>` header with every authenticated request.
- The FastAPI backend validates:
  - Token signature against the Supabase JWT secret or JWKS endpoint.
  - Token expiration (`exp` claim).
  - Subject claim (`sub`), mapping directly to `profiles.id`.

### 2.2 Emergency Sharing Authorization
- When an emergency is created, the backend generates a cryptographically secure random token:
  $$\text{token} = \text{secrets.token\_urlsafe}(32)$$
- The database stores **only** the SHA-256 hash of this token:
  $$\text{token\_hash} = \text{SHA-256}(\text{token})$$
- When a trusted contact opens `http://<domain>/emergency/{token}`, the backend hashes the incoming token and looks up the active sharing session.
- Tokens enforce:
  - Strict time expiration (default: $2$ hours).
  - Explicit revocation (`revoked_at` timestamp).
  - Rate limiting on lookup attempts to prevent brute-force attacks.

---

## 3. Row Level Security (RLS) & Database Hardening

- All PostgreSQL tables in Supabase have `ROW LEVEL SECURITY` enabled.
- Default policy on every table is **DENY ALL**.
- Explicit policies permit users to read and update only rows where `user_id = auth.uid()`.
- Emergency attempts and sharing records are managed solely via backend service methods or stored procedures.

---

## 4. AI Guardrails & Tool Execution Boundaries

```mermaid
flowchart LR
    UserQuery["Incoming Query (Trusted Contact)"] --> LLM["LLM Agent"]
    LLM --> Intent["Intent Classification"]
    Intent --> ToolRouter["Tool Permission Gate"]
    ToolRouter -- Authorized --> Registry["Tool Registry (Pydantic Validated)"]
    ToolRouter -- Unauthorized --> Reject["Reject & Log Warning"]
    Registry --> Fetcher["Deterministic Service Layer"]
    Fetcher --> VerifiedData["Verified DB / API Telemetry"]
    VerifiedData --> Formatter["Calm & Factual Response"]
```

1. **No Direct SQL Execution:** The LLM cannot query SQL or access raw database cursors.
2. **Typed Pydantic Tool Schemas:** Every tool call arguments are strictly validated against Pydantic schemas.
3. **Identity & Truth Enforcement:**
   - The agent must state: *"I am Sathi, an AI assistant coordinating for [User Name]."*
   - The agent must never claim emergency services (police, ambulance) have arrived or been dispatched unless the backend orchestrator explicitly verifies that an external API confirmed dispatch.
   - If GPS coordinates are older than $5$ minutes, the agent must preface the location with *"Last recorded [X] minutes ago; live GPS is currently unavailable."*

---

## 5. Mobile Sensor & Gesture Protection

- **False Positive Prevention:**
  - Accelerometer vector magnitude:
    $$a_{mag} = \sqrt{a_x^2 + a_y^2 + a_z^2}$$
  - Dynamic thresholding requiring multiple consecutive high-jolt peaks within a $1.5$-second window.
  - A mandatory $5$-second audio/haptic cancellation grace period is triggered before dispatching the network payload.
- **Cooldown Interval:** A $30$-second cooldown timer is enforced on device and verified on the backend to avoid denial-of-service spam.

---

## 6. Audit & Privacy Compliance

- Emergency events maintain immutable audit trails (`started_at`, `escalated_at`, `resolved_at`, `resolution_reason`).
- Users have full access to delete their journey history and account data via `/api/v1/profile` (GDPR/DPDP compliance).
- No audio or video is recorded during WebRTC sessions; audio/video streams are point-to-point and ephemeral.
