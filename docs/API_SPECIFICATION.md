# SafeRoute Sathi — Backend API Specification

**Version:** 1.0.0  
**Base URL:** `http://localhost:8000/api/v1` (Production: `/api/v1`)  
**Protocol:** RESTful JSON over HTTPS + Real-time WebSockets over WSS  

---

## 1. Authentication & Headers

Requests from authenticated mobile clients must include:
```http
Authorization: Bearer <Supabase_JWT_Token>
Content-Type: application/json
```
Requests from trusted contacts accessing the public emergency dashboard do **not** require bearer tokens; instead they pass the cryptographically secure sharing token either in the URL route parameter (`/sharing/{token}`) or header:
```http
X-Emergency-Token: <Token_Hex>
```

---

## 2. Endpoints Summary

| Category | Method | Endpoint | Description |
|---|---|---|---|
| **Health** | `GET` | `/health` | Server health & readiness probe |
| **Profile** | `GET` | `/profile` | Retrieve user profile |
| | `PATCH` | `/profile` | Update profile information |
| **Contacts** | `GET` | `/contacts` | List configured trusted contacts |
| | `POST` | `/contacts` | Add a new trusted contact |
| | `PATCH` | `/contacts/{id}` | Update contact details |
| | `DELETE` | `/contacts/{id}` | Remove a trusted contact |
| **Routes** | `POST` | `/routes/geocode` | Search addresses via Nominatim |
| | `POST` | `/routes/calculate` | Compute & rank routes via OSRM |
| **Journeys** | `POST` | `/journeys` | Create a planned journey |
| | `GET` | `/journeys/{id}` | Retrieve journey details |
| | `POST` | `/journeys/{id}/start` | Start journey lifecycle |
| | `POST` | `/journeys/{id}/location` | Submit live GPS telemetry |
| | `POST` | `/journeys/{id}/complete` | Mark journey as finished |
| **Emergencies**| `POST` | `/emergencies` | Trigger emergency (gesture/button) |
| | `GET` | `/emergencies/{id}` | Retrieve emergency event details |
| | `POST` | `/emergencies/{id}/location` | Update emergency location |
| | `POST` | `/emergencies/{id}/escalate` | Escalate to secondary contacts |
| | `POST` | `/emergencies/{id}/cancel` | Cancel false alarm (grace period) |
| | `POST` | `/emergencies/{id}/resolve` | Mark emergency as resolved |
| **Sharing** | `POST` | `/sharing` | Create emergency access token |
| | `GET` | `/sharing/{token}` | Retrieve telemetry for dashboard |
| | `DELETE` | `/sharing/{id}` | Revoke active sharing token |
| **AI Agent** | `POST` | `/agent/chat` | Conversational query with tool use |
| | `POST` | `/agent/action` | Execute authorized tool action |
| | `GET` | `/agent/status/{id}` | Retrieve agent session status |
| **Help** | `GET` | `/help/nearby` | Query nearby police/hospitals |
| **WebSockets** | `WS` | `/ws/emergency/{id}` | Live emergency telemetry stream |
| | `WS` | `/ws/webrtc/{session_id}`| WebRTC signaling peer bridge |

---

## 3. Detailed Request & Response Payloads

### 3.1 Routing & Preferences

#### `POST /routes/calculate`
**Request:**
```json
{
  "origin": {"lat": 12.9716, "lng": 77.5946},
  "destination": {"lat": 12.9352, "lng": 77.6245},
  "preferences": {
    "prioritize_lighting": true,
    "prioritize_public_activity": true,
    "avoid_isolated": true
  }
}
```
**Response:** `200 OK`
```json
{
  "routes": [
    {
      "id": "route_1_main",
      "distance_meters": 5420.0,
      "duration_seconds": 1080.0,
      "geometry": "polyline_string...",
      "ranking_score": 0.88,
      "factors": {
        "distance_score": 0.85,
        "lighting_score": 0.90,
        "activity_score": 0.90,
        "is_data_estimated": true
      },
      "explanation": "Primary arterial route with commercial street lighting and moderate pedestrian activity."
    }
  ]
}
```

### 3.2 Emergency Trigger & Orchestration

#### `POST /emergencies`
**Request:**
```json
{
  "journey_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "trigger_type": "GESTURE_SHAKE",
  "location": {
    "latitude": 12.9716,
    "longitude": 77.5946,
    "accuracy_meters": 8.5
  },
  "notes": "Shake threshold exceeded (28.4 m/s²)"
}
```
**Response:** `201 Created`
```json
{
  "emergency": {
    "id": "7ca65f64-5717-4562-b3fc-2c963f66afa6",
    "user_id": "usr_998811",
    "status": "DISPATCHING",
    "trigger_type": "GESTURE_SHAKE",
    "started_at": "2026-11-28T16:22:00Z"
  },
  "sharing_session": {
    "id": "sh_112233",
    "token": "4f8a29b8c312...64chars",
    "dashboard_url": "http://localhost:5173/emergency/4f8a29b8c312...64chars",
    "expires_at": "2026-11-28T18:22:00Z"
  },
  "attempts_initiated": 2
}
```

### 3.3 Trusted Contact Public Sharing

#### `GET /sharing/{token}`
**Response:** `200 OK`
```json
{
  "emergency_id": "7ca65f64-5717-4562-b3fc-2c963f66afa6",
  "status": "DISPATCHING",
  "started_at": "2026-11-28T16:22:00Z",
  "user_name": "Priya Sharma",
  "latest_location": {
    "latitude": 12.9716,
    "longitude": 77.5946,
    "accuracy_meters": 8.5,
    "reverse_address": "Near MG Road Metro, Bangalore",
    "recorded_at": "2026-11-28T16:22:05Z"
  },
  "journey": {
    "origin_label": "MG Road",
    "destination_label": "Koramangala 4th Block",
    "status": "IN_PROGRESS"
  },
  "contacts_notified": [
    {"name": "Ananya (Sister)", "priority": 1, "status": "ACKNOWLEDGED"}
  ],
  "escalated": false
}
```

### 3.4 AI Agent Interaction with Tool Calling

#### `POST /agent/chat`
**Request:**
```json
{
  "emergency_id": "7ca65f64-5717-4562-b3fc-2c963f66afa6",
  "token": "4f8a29b8c312...64chars",
  "message": "Where is she right now? What happened?"
}
```
**Response:** `200 OK`
```json
{
  "response": "Priya triggered an emergency via motion gesture at 16:22 IST. Her latest confirmed GPS location is near MG Road Metro, Bangalore, recorded 2 minutes ago with 8.5m accuracy. Her planned destination was Koramangala. Would you like me to request an escalation or locate nearby police stations?",
  "tools_used": ["get_emergency_status", "get_latest_location", "get_journey_details"],
  "timestamp": "2026-11-28T16:24:10Z"
}
```

### 3.5 Nearby Assistance (OpenStreetMap Overpass)

#### `GET /help/nearby?lat=12.9716&lng=77.5946&radius_meters=3000`
**Response:** `200 OK`
```json
{
  "police_stations": [
    {
      "name": "Cubbon Park Police Station",
      "latitude": 12.9754,
      "longitude": 77.5982,
      "distance_meters": 560,
      "phone": "080-22942542",
      "source": "OpenStreetMap Contributors"
    }
  ],
  "hospitals": [
    {
      "name": "Bowring and Lady Curzon Hospital",
      "latitude": 12.9818,
      "longitude": 77.6045,
      "distance_meters": 1450,
      "emergency_available": true,
      "source": "OpenStreetMap Contributors"
    }
  ],
  "disclaimer": "Facility locations are provided by OpenStreetMap public data. Availability of staff or services is not guaranteed."
}
```
