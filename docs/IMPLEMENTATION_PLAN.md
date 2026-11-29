# SafeRoute Sathi — Phased Implementation Plan

---

## Roadmap Overview

```mermaid
flowchart TD
    S0["Stage 0: Audit & Architecture"] --> S1["Stage 1: Project Foundation"]
    S1 --> S2["Stage 2: Design System & UI"]
    S1 --> S3["Stage 3: Auth & Repositories"]
    S3 --> S4["Stage 4: Trusted Contacts"]
    S3 --> S5["Stage 5: Routing & Intelligence"]
    S4 --> S6["Stage 6: Journey Management"]
    S5 --> S6
    S6 --> S7["Stage 7: Gesture Detection"]
    S6 --> S8["Stage 8: Emergency Orchestrator"]
    S7 --> S8
    S8 --> S9["Stage 9: Location Sharing"]
    S8 --> S10["Stage 10: AI Agent Engine"]
    S9 --> S11["Stage 11: Trusted Contact Dashboard"]
    S10 --> S11
    S8 --> S12["Stage 12: Nearby Assistance"]
    S11 --> S13["Stage 13: WebRTC Audio/Video"]
    S12 --> S14["Stage 14: Security Hardening"]
    S13 --> S14
    S14 --> S15["Stage 15: Automated Tests"]
    S15 --> S16["Stage 16: Deployment & Build"]
    S16 --> S17["Stage 17: Validation & Demo"]
```

---

## Detailed Stages & Deliverables

### Stage 0: Project Audit & Foundation (Completed)
- Clean and audit PRD requirements.
- Produce core technical documentation (`ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`, `SECURITY.md`, `TECHNICAL_DECISIONS.md`, `PROGRESS.md`).

### Stage 1: Project Foundation Setup
- Initialize Git repository.
- Scaffold `saferoute-backend/` (FastAPI, requirements, configuration).
- Scaffold `saferoute-mobile/` (Expo, TypeScript, configuration).
- Scaffold `saferoute-web/` (React, TypeScript, Vite, Tailwind/CSS).
- Configure environment templates (`.env.example`).

### Stage 2: UI & Design System
- Establish color tokens: Forest Green (Primary `#104f38`), Soft Mint (`#e8f5e9`), High-Contrast Alert Red (`#d32f2f`), Amber Warning (`#ed6c02`), Off-white Background (`#f8fafc`).
- Reusable UI primitives: Buttons, Cards, Status Badges, Emergency Alert Bars, Map Wrappers.

### Stage 3: Authentication & User Profile
- Dual-mode authentication (Supabase JWT with fallback local JWT authenticator).
- Profile retrieval and update APIs (`/profile`).
- Mobile auth screens (Login, Signup, Profile).

### Stage 4: Trusted Contacts Management
- Contact CRUD API (`/contacts`).
- Priority sorting (1 to 5) and enabled flags.
- Mobile Contact Setup Screen with validation and relationship tagging.

### Stage 5: Route System & Intelligence
- Nominatim address search (`/routes/geocode`).
- OSRM route computation (`/routes/calculate`).
- Transparent deterministic preference ranking algorithm (lighting, activity, isolation score).
- Route selection screen with comparison metrics and explanations.

### Stage 6: Journey Management
- Journey lifecycle APIs (`/journeys`, `/start`, `/location`, `/complete`).
- Active journey screen with ETA countdown, location tracker, and live status.

### Stage 7: Gesture Detection Engine
- Accelerometer subscription with rolling magnitude variance filter.
- Shake trigger thresholding with cooldown and 5s grace screen.
- Emergency button press-and-hold fallback.

### Stage 8: Emergency Orchestrator
- Deterministic state machine (`TRIGGERED`, `VALIDATING`, `DISPATCHING`, `ESCALATED`, `RESOLVED`, `CANCELLED`).
- Deduplication within 30-second window.
- Emergency event APIs and notification dispatch records.

### Stage 9: Location Sharing & Security
- Cryptographic sharing token generator with SHA-256 hash storage.
- Public token resolution endpoint (`/sharing/{token}`) with expiration and revocation.

### Stage 10: AI Emergency Communication Agent
- Tool registry: `get_emergency_status`, `get_latest_location`, `get_journey_details`, `get_contact_status`, `request_escalation`, `get_nearby_assistance`.
- Modular LLM provider (Google Gemini API with deterministic rule-based ReAct fallback).
- Factuality enforcement and identity transparency.

### Stage 11: Trusted-Contact Web Dashboard
- Standalone web app for contacts.
- Live Leaflet map displaying real-time location pin, accuracy radius, and journey breadcrumbs.
- Voice and text AI Agent communication using Web Speech API.
- Escalation trigger and status badge.

### Stage 12: Nearby Assistance Discovery
- Overpass API integration to locate nearest police stations and hospitals.
- Address, distance, and direct navigation links.

### Stage 13: Real-Time Audio/Video (WebRTC)
- In-browser WebRTC audio/video call between trusted contact and user.
- WebSocket signaling server in FastAPI.

### Stage 14: Security & Privacy Hardening
- Input validation, rate limiting, RLS verification, token expiry checks.

### Stage 15: Automated Testing
- Unit and integration tests for emergency state machine, route ranking, tool execution, sharing tokens, and journey lifecycle.

### Stage 16: Deployment & Build Configuration
- Dockerfile / run scripts for backend and web dashboard.
- Mobile app build verification.

### Stage 17: Final Validation & Hackathon Demo
- End-to-end rehearsal: Journey start $\rightarrow$ Motion shake trigger $\rightarrow$ Grace countdown $\rightarrow$ Emergency dispatch $\rightarrow$ Contact opens web dashboard $\rightarrow$ Live map pin shows location $\rightarrow$ Contact speaks to AI agent $\rightarrow$ Escalation triggered $\rightarrow$ Resolution.
