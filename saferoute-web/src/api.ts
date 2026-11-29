import type {
  SharedEmergencyData,
  NearbyHelpResponse,
  CommunityReport,
  CivicAnalytics,
  TrustedContact,
  GeocodeItem,
  RouteCalculateResponse,
  VisionAnalysisResponse,
} from './types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export async function fetchSharedEmergency(token: string): Promise<SharedEmergencyData> {
  const res = await fetch(`${API_BASE}/sharing/${token}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to load emergency' }));
    throw new Error(err.detail || 'Unauthorized or expired token');
  }
  return res.json();
}

export async function escalateEmergencyViaToken(token: string, reason: string): Promise<void> {
  const res = await fetch(`${API_BASE}/sharing/${token}/escalate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to escalate' }));
    throw new Error(err.detail || 'Failed to escalate');
  }
}

export async function sendAgentMessage(
  emergencyId: string,
  token: string,
  message: string
): Promise<{ response: string; tools_used: string[]; timestamp: string }> {
  const res = await fetch(`${API_BASE}/agent/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emergency_id: emergencyId, token, message }),
  });
  if (!res.ok) {
    throw new Error('Failed to communicate with Sathi AI agent');
  }
  return res.json();
}

export async function fetchNearbyHelp(lat: number, lng: number): Promise<NearbyHelpResponse> {
  const res = await fetch(`${API_BASE}/help/nearby?lat=${lat}&lng=${lng}&radius_meters=3500`);
  if (!res.ok) {
    throw new Error('Failed to fetch nearby assistance locations');
  }
  return res.json();
}

function getFallbackLocation(
  coords?: { latitude: number; longitude: number; accuracy_meters: number }
): { latitude: number; longitude: number; accuracy_meters: number } {
  if (coords) return coords;
  try {
    const saved = localStorage.getItem('sathi_manual_pin');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (typeof parsed?.latitude === 'number' && typeof parsed?.longitude === 'number') {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  // Default demo fallback in Pune (Shivajinagar / FC Road)
  return {
    latitude: 18.5204,
    longitude: 73.8567,
    accuracy_meters: 10.5,
  };
}

export async function createDemoEmergency(
  triggerType: 'GESTURE_SHAKE' | 'SILENT_2_TAP' | 'TRIPLE_TAP_POLICE' | 'SILENT_HAND_GESTURE' = 'SILENT_2_TAP',
  coords?: { latitude: number; longitude: number; accuracy_meters: number }
): Promise<string> {
  const res = await fetch(`${API_BASE}/emergencies`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer usr_demo_user_123',
    },
    body: JSON.stringify({
      trigger_type: triggerType,
      location: getFallbackLocation(coords),
      notes: `Demo emergency (${triggerType}) triggered for Hackathon Verification`,
    }),
  });
  if (!res.ok) {
    throw new Error('Could not initialize demo emergency. Make sure backend is running on port 8000.');
  }
  const data = await res.json();
  return data.sharing_token;
}

export async function pushLiveLocation(
  token: string,
  latitude: number,
  longitude: number,
  accuracy_meters: number
): Promise<void> {
  await fetch(`${API_BASE}/sharing/${token}/location`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ latitude, longitude, accuracy_meters }),
  });
}

export async function fetchCommunityReports(): Promise<CommunityReport[]> {
  const res = await fetch(`${API_BASE}/reports`);
  if (!res.ok) throw new Error('Failed to load community reports');
  return res.json();
}

export async function createCommunityReport(payload: {
  category: string;
  description: string;
  latitude: number;
  longitude: number;
  area_label: string;
  severity: number;
}): Promise<CommunityReport> {
  const res = await fetch(`${API_BASE}/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to submit report');
  return res.json();
}

export async function verifyCommunityReport(id: string): Promise<CommunityReport> {
  const res = await fetch(`${API_BASE}/reports/${id}/verify`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to verify report');
  return res.json();
}

export async function resolveCommunityReport(id: string): Promise<CommunityReport> {
  const res = await fetch(`${API_BASE}/reports/${id}/resolve`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to resolve report');
  return res.json();
}

export async function fetchCivicAnalytics(): Promise<CivicAnalytics> {
  const res = await fetch(`${API_BASE}/reports/analytics`);
  if (!res.ok) throw new Error('Failed to fetch civic analytics');
  return res.json();
}

const DEMO_AUTH_HEADER = {
  'Content-Type': 'application/json',
  Authorization: 'Bearer usr_demo_user_123',
};

export async function fetchContacts(): Promise<TrustedContact[]> {
  const res = await fetch(`${API_BASE}/contacts`, { headers: DEMO_AUTH_HEADER });
  if (!res.ok) throw new Error('Failed to fetch emergency contacts');
  return res.json();
}

export async function updateContact(
  id: string,
  payload: { name?: string; phone?: string; relationship?: string; priority?: number }
): Promise<TrustedContact> {
  const res = await fetch(`${API_BASE}/contacts/${id}`, {
    method: 'PATCH',
    headers: DEMO_AUTH_HEADER,
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to update contact');
  return res.json();
}

export async function createContact(payload: {
  name: string;
  phone: string;
  relationship: string;
  priority: number;
}): Promise<TrustedContact> {
  const res = await fetch(`${API_BASE}/contacts`, {
    method: 'POST',
    headers: DEMO_AUTH_HEADER,
    body: JSON.stringify({ ...payload, enabled: true }),
  });
  if (!res.ok) throw new Error('Failed to create contact');
  return res.json();
}

export async function geocodePlace(query: string): Promise<GeocodeItem[]> {
  const res = await fetch(`${API_BASE}/routes/geocode`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, limit: 5 }),
  });
  if (!res.ok) throw new Error('Failed to search place');
  return res.json();
}

export async function calculateSafeRoutes(
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number },
  preferences: {
    prioritize_lighting: boolean;
    prioritize_public_activity: boolean;
    prefer_transit_proximity: boolean;
  }
): Promise<RouteCalculateResponse> {
  const res = await fetch(`${API_BASE}/routes/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ origin, destination, preferences }),
  });
  if (!res.ok) throw new Error('Failed to calculate routes');
  return res.json();
}

export async function analyzeCameraFrame(
  emergencyId: string,
  token: string,
  imageBase64: string,
  promptContext: string
): Promise<VisionAnalysisResponse> {
  const res = await fetch(`${API_BASE}/agent/analyze-frame`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      emergency_id: emergencyId,
      token,
      image_base64: imageBase64,
      prompt_context: promptContext,
    }),
  });
  if (!res.ok) throw new Error('Failed to analyze camera frame');
  return res.json();
}

export async function triggerTwilioCall(
  token: string,
  toPhone?: string,
  spokenMessage?: string
): Promise<{
  success: boolean;
  mode: string;
  to: string;
  call_sid?: string;
  status: string;
  error?: string;
  sms?: { success: boolean; sid?: string; status: string; error?: string } | null;
  whatsapp?: { success: boolean; sid?: string; status: string; error?: string } | null;
}> {
  const res = await fetch(`${API_BASE}/sharing/${token}/call-twilio`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ to_phone: toPhone, spoken_message: spokenMessage }),
  });
  if (!res.ok) throw new Error('Failed to trigger Twilio call');
  return res.json();
}
