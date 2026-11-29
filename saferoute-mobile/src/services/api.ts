import {
  Profile,
  TrustedContact,
  GeocodeItem,
  RoutePreferences,
  RouteOption,
  Journey,
  EmergencyDetail,
} from '../types';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  Authorization: 'Bearer usr_demo_user_123',
};

export const ApiService = {
  async getProfile(): Promise<Profile> {
    const res = await fetch(`${API_BASE}/profile`, { headers: DEFAULT_HEADERS });
    if (!res.ok) throw new Error('Failed to load profile');
    return res.json();
  },

  async listContacts(): Promise<TrustedContact[]> {
    const res = await fetch(`${API_BASE}/contacts`, { headers: DEFAULT_HEADERS });
    if (!res.ok) throw new Error('Failed to load contacts');
    return res.json();
  },

  async addContact(contact: Omit<TrustedContact, 'id'>): Promise<TrustedContact> {
    const res = await fetch(`${API_BASE}/contacts`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify(contact),
    });
    if (!res.ok) throw new Error('Failed to add contact');
    return res.json();
  },

  async deleteContact(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/contacts/${id}`, {
      method: 'DELETE',
      headers: DEFAULT_HEADERS,
    });
    if (!res.ok) throw new Error('Failed to delete contact');
  },

  async geocodeDestination(query: string): Promise<GeocodeItem[]> {
    const res = await fetch(`${API_BASE}/routes/geocode`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({ query, limit: 5 }),
    });
    if (!res.ok) throw new Error('Failed to search destination');
    return res.json();
  },

  async calculateRoutes(
    origin: { lat: number; lng: number },
    destination: { lat: number; lng: number },
    preferences: RoutePreferences
  ): Promise<{ routes: RouteOption[]; disclaimer: string }> {
    const res = await fetch(`${API_BASE}/routes/calculate`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({ origin, destination, preferences }),
    });
    if (!res.ok) throw new Error('Failed to calculate routes');
    return res.json();
  },

  async createAndStartJourney(payload: {
    origin_lat: number;
    origin_lng: number;
    origin_label: string;
    destination_lat: number;
    destination_lng: number;
    destination_label: string;
    selected_route_id: string;
    distance_km: number;
    estimated_duration_mins: number;
  }): Promise<Journey> {
    const createRes = await fetch(`${API_BASE}/journeys`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify(payload),
    });
    if (!createRes.ok) throw new Error('Failed to create journey');
    const created: Journey = await createRes.json();

    const startRes = await fetch(`${API_BASE}/journeys/${created.id}/start`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
    });
    if (!startRes.ok) throw new Error('Failed to start journey');
    return startRes.json();
  },

  async sendJourneyLocation(journeyId: string, lat: number, lng: number, accuracy: number): Promise<void> {
    await fetch(`${API_BASE}/journeys/${journeyId}/location`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({ latitude: lat, longitude: lng, accuracy_meters: accuracy }),
    });
  },

  async completeJourney(journeyId: string): Promise<void> {
    await fetch(`${API_BASE}/journeys/${journeyId}/complete`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
    });
  },

  async triggerEmergency(payload: {
    journey_id?: string;
    trigger_type:
      | 'GESTURE_SHAKE'
      | 'MANUAL_BUTTON'
      | 'SILENT_2_TAP'
      | 'TRIPLE_TAP_POLICE'
      | 'SILENT_HAND_GESTURE';
    latitude: number;
    longitude: number;
    accuracy_meters: number;
    notes?: string;
  }): Promise<EmergencyDetail> {
    const res = await fetch(`${API_BASE}/emergencies`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({
        journey_id: payload.journey_id,
        trigger_type: payload.trigger_type,
        location: {
          latitude: payload.latitude,
          longitude: payload.longitude,
          accuracy_meters: payload.accuracy_meters,
        },
        notes: payload.notes,
      }),
    });
    if (!res.ok) throw new Error('Failed to trigger emergency');
    return res.json();
  },

  async cancelEmergency(emergencyId: string): Promise<void> {
    await fetch(`${API_BASE}/emergencies/${emergencyId}/cancel`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({ reason: 'Cancelled by user on mobile' }),
    });
  },

  async resolveEmergency(emergencyId: string): Promise<void> {
    await fetch(`${API_BASE}/emergencies/${emergencyId}/resolve`, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body: JSON.stringify({ reason: 'Resolved safely by user' }),
    });
  },
};
