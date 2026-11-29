# SafeRoute Sathi — AI-Powered Journey Safety Companion

> **Live Web App (Netlify):** https://saferoute-sathi-pune.netlify.app

**SafeRoute Sathi** is a privacy-conscious, modular journey companion and emergency coordination system consisting of:
1. **Mobile Application (`saferoute-mobile`)**: React Native / Expo Android-first client with contextual route planning, active journey monitoring, accelerometer shake gesture trigger, and emergency button fallback.
2. **Backend Core (`saferoute-backend`)**: FastAPI Python service with a deterministic emergency orchestrator state machine, OSRM/Nominatim routing, Overpass nearby assistance discovery, cryptographic token sharing, WebSockets for WebRTC signaling, and a tool-scoped AI emergency communication agent.
3. **Trusted-Contact Web Dashboard (`saferoute-web`)**: Responsive React + TypeScript + Vite portal featuring a real 3D Pune city hero (MapLibre GL JS + Maptiler 3D architectural buildings, Light/Dark mode toggle, and glowing demo route), live Leaflet OpenStreetMap telemetry, browser speech AI voice/text interaction, escalation controls, and peer-to-peer WebRTC calling.

---

## Key Features

### 1. Real 3D City Hero & Light/Dark Theme
- **3D Pune Cityscape (`HeroRealCity.tsx`)**: Renders real OpenStreetMap building footprints extruded in 3D with directional lighting and vertical gradients via MapLibre GL JS + Maptiler vector tiles.
- **Animated Demo Journey**: Progressive glowing cyan route reveal (`Swargate → Koregaon Park`), pulsing location marker, destination beacon, Pause/Resume, Recenter, and opt-in **Enable Real GPS** toggle.
- **Light & Dark Mode**: Navbar toggle (`localStorage`-persisted) that dynamically switches both the SaaS UI and the 3D MapLibre city between dark architectural slate/navy and light silver-slate themes.

### 2. Multi-Channel Emergency Dispatch (Twilio Voice, SMS & WhatsApp)
- **Automated Voice Call**: Places an outbound Twilio voice call (with Twimlet URL fallback for trial accounts) speaking the user's name, trigger type, and verified location.
- **Auto SMS & WhatsApp Live Location**: Automatically dispatches an SMS and WhatsApp message containing the Google Maps live location link alongside voice calls without requiring a manual send click.

### 3. Sathi AI Calling Screen & Gemini Vision
- **Cosmic Calling UI (`AICallAndVisionPanel.tsx`)**: Displays the Sathi AI avatar (`sathi-avatar.jpg`) with an animated neon waveform while speaking the emergency script.
- **Silent 1-Finger Camera Signal**: Uses Gemini Vision (`GEMINI_API_KEY`) to analyze live camera frames when the user cannot speak safely.

### 4. Exact Pin Location Override & Preference-Ranked Routing
- **Manual "Set Exact Pin" Bar**: Lets users bypass inaccurate desktop Wi-Fi geolocation by entering their exact street/landmark, updating the active emergency coordinates and AI spoken address.
- **OSRM & Nominatim Routing**: Preference-ranked routes weighted by lighting, commercial activity, and transit hubs with India-scoped geocoding (`countrycodes=in`) and Pune landmark alias normalization (e.g., `swarget` → `Swargate`).

---

## System Architecture

```mermaid
flowchart LR
    User["User Browser / Mobile App"] --> Web["saferoute-web (React + Vite on Netlify)"]
    User --> Mobile["saferoute-mobile (Expo React Native)"]
    Web -->|"REST + WebSockets"| API["saferoute-backend (FastAPI + SQLite)"]
    Mobile -->|"REST + WebSockets"| API
    Web -->|"3D Vector Tiles"| Maptiler["Maptiler 3D Pune Tiles"]
    API -->|"OSRM / Overpass / Nominatim"| OSM["OpenStreetMap Services"]
    API -->|"Voice, SMS & WhatsApp"| Twilio["Twilio API"]
    API -->|"AI Chat & Camera Vision"| Gemini["Google Gemini API"]
```

### Emergency Dispatch Flow

```mermaid
sequenceDiagram
    participant U as User (2-Tap / 3-Tap / Shake)
    participant W as saferoute-web / Mobile
    participant B as FastAPI Orchestrator
    participant T as Twilio (Voice + SMS + WhatsApp)
    participant C as Trusted Contact

    U->>W: Trigger Silent Alert
    W->>B: POST /emergencies/trigger (GPS + Trigger Type)
    B->>B: Generate SHA-256 Sharing Token
    B->>T: Initiate Voice Call (Sathi AI Script)
    B->>T: Auto-Send SMS + WhatsApp Live Location
    T-->>C: Call + Google Maps Link
    B-->>W: Return Token & Dispatch Status
    C->>W: Open Live Dashboard via Token
```

### Emergency State Machine

```mermaid
stateDiagram-v2
    [*] --> TRIGGERED: 2-Tap / 3-Tap / Shake
    TRIGGERED --> DISPATCHING: Cooldown check passed (30s)
    DISPATCHING --> ESCALATED: 3-Tap Police / Escalate
    DISPATCHING --> RESOLVED: Safe confirmation
    ESCALATED --> RESOLVED: Assistance confirmed
    DISPATCHING --> CANCELLED: False alarm
    RESOLVED --> [*]
    CANCELLED --> [*]
```

### 3D Hero City & Light/Dark Theme Flow

```mermaid
flowchart TD
    Toggle["Navbar Light / Dark Toggle"] -->|"Persists sathi_theme"| Page["SaaSLandingPage State"]
    Page -->|"theme = dark"| DarkStyle["Maptiler streets-v2-dark + Navy 3D Buildings"]
    Page -->|"theme = light"| LightStyle["Maptiler streets-v2 + Silver-Slate 3D Buildings"]
    DarkStyle --> Route["Glowing Cyan Route + Pulsing Marker"]
    LightStyle --> Route
    GPS["Enable Real GPS (Opt-In)"] -->|"Updates Marker"| Route
```

### Safe Route & Exact Pin Location Flow

```mermaid
flowchart LR
    Input["Source & Destination Input"] --> Geocode["India-Scoped Nominatim + Landmark Aliases"]
    Geocode --> OSRM["OSRM Route Polylines"]
    OSRM --> Rank["Deterministic Safety Ranking (Lighting & Activity)"]
    Pin["Manual Set Exact Pin Bar"] -->|"Overrides Desktop Wi-Fi GPS"| Coords["Verified Coordinates & Address"]
    Coords --> Sathi["Sathi AI Spoken Script & Live Map"]
```

---

## Project Structure

```
yolo/
├── netlify.toml                # Netlify SPA & Base Directory Build Config (saferoute-web)
├── docs/                       # Architecture, Database Schema, API Specs, Security, ADRs, Progress
├── saferoute-backend/          # FastAPI Python Backend + Automated Pytest Suite (11/11 tests)
├── saferoute-web/              # React + TypeScript + Vite Trusted-Contact Web Dashboard
│   └── src/features/landing/   # Real 3D Pune MapLibre Hero, Demo Route, GPS & Reduced-Motion Hooks
└── saferoute-mobile/           # Expo React Native TypeScript Mobile App
```

---

## Environment Configuration

- **Backend (`saferoute-backend/.env`)**: Configure `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`, `TWILIO_WHATSAPP_FROM`, and `GEMINI_API_KEY` (see `saferoute-backend/.env.example`).
- **Web Frontend (`saferoute-web/.env.local` / Netlify Env Vars)**: Set `VITE_MAPTILER_KEY` for Maptiler vector tiles & 3D building extrusions, and `VITE_API_BASE_URL` (defaults to `http://localhost:8000/api/v1`) when connecting to a hosted backend.

---

## Quick Start & Local Demo

### 1. Start the Backend API (Port 8000)
```bash
cd saferoute-backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
- Interactive Swagger API Docs: `http://localhost:8000/docs`
- Automatically initializes a zero-setup local SQLite database (`saferoute.db`) with demo user (`Priya Sharma`) and seeded trusted contacts.

### 2. Start the Trusted-Contact Web Dashboard (Port 5173)
```bash
cd saferoute-web
npm install
npm run dev
```
- Open `http://localhost:5173` in your browser.
- Run `npm run build` (`tsc -b && vite build`) to verify TypeScript strict checks and production bundle output.
- *Vite + MapLibre Note:* `vite.config.ts` excludes `maplibre-gl` from `optimizeDeps` so the MapLibre Web Worker (`maplibre-gl-worker.mjs`) loads cleanly during dev mode.
- Click **"2-Tap Silent Alert"** or **"Launch Live Console"** to automatically trigger an emergency on the backend, generate a secure SHA-256 sharing token, render the live map, query OpenStreetMap Overpass for nearby police stations/hospitals, and talk to **Sathi AI** using voice or text!

### 3. Run the Mobile Application (Expo)
```bash
cd saferoute-mobile
npm install
npx expo start
```
- Scan the QR code with Expo Go on Android, or run on an Android Emulator.
- *Note for Android Emulator:* Set `EXPO_PUBLIC_API_URL=http://10.0.2.2:8000/api/v1` so the emulator can reach your host `localhost:8000`.

---

## Deployment & Hosting

- **Frontend (`saferoute-web`) on Netlify:** Deployed at https://saferoute-sathi-pune.netlify.app using root [`netlify.toml`](netlify.toml) (`base = "saferoute-web"`, `command = "npm run build"`, `publish = "dist"`, and SPA `/* -> /index.html` redirect).
- **Backend (`saferoute-backend`) on Render / Railway:** Run `pip install -r requirements.txt` and start with `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, then point `VITE_API_BASE_URL` in Netlify to `https://<your-backend-host>/api/v1`.

---

## Running Automated Tests

```bash
cd saferoute-backend
python -m pytest -v
```
Tests cover:
- Deterministic emergency state machine (`TRIGGERED` → `DISPATCHING` → `ESCALATED` → `RESOLVED` / `CANCELLED`)
- Cooldown trigger deduplication (30s window)
- Cryptographic SHA-256 sharing tokens and access validation
- Journey lifecycle and GPS location updates
- Route calculation and deterministic preference ranking
- Trusted contacts CRUD operations
- AI Agent tool execution boundaries and unauthorized tool rejection

---

## Known Limitations & Free-Tier Compliance
- **Twilio Trial Verified Recipients:** On a Twilio trial account, outbound voice calls and SMS messages require destination numbers to be verified under **Twilio Console → Verified Caller IDs**. Unverified numbers return a `TWILIO_ERROR` honestly in the UI rather than faking delivery, while the Trusted-Contact Web Dashboard, Web Speech AI Agent, and WebRTC remain fully operational.
- **3D Landing Route:** The glowing 3D hero route (`Swargate → Koregaon Park`) is a clearly labeled demonstration corridor; real user navigation uses OSRM + OpenStreetMap in the Route Planner.
- **Route Rankings:** Preference scores (lighting, public activity) are deterministic approximations based on OpenStreetMap road hierarchy and do not guarantee absolute personal safety.
- **Emergency Services:** SafeRoute Sathi does not replace official emergency services (e.g., 112 / 911).
