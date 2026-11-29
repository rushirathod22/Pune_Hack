export interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy_meters: number;
  speed_mps?: number;
  heading?: number;
}

export interface EmergencyAttempt {
  id: string;
  contact_id?: string;
  contact_name?: string;
  attempt_type: string;
  status: string;
  details?: string;
  started_at: string;
}

export interface SharedEmergencyData {
  emergency_id: string;
  user_name: string;
  status: string;
  trigger_type: string;
  started_at: string;
  escalated_at?: string;
  resolved_at?: string;
  latest_location?: Coordinates;
  reverse_address?: string;
  journey?: {
    origin_label: string;
    destination_label: string;
    distance_km?: number;
    estimated_duration_mins?: number;
    status: string;
  };
  contacts_notified: EmergencyAttempt[];
  is_escalated: boolean;
  is_resolved: boolean;
}

export interface HelpFacility {
  id: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  distance_meters: number;
  address?: string;
  phone?: string;
  source: string;
}

export interface NearbyHelpResponse {
  latitude: number;
  longitude: number;
  radius_meters: number;
  police_stations: HelpFacility[];
  hospitals: HelpFacility[];
  disclaimer: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  toolsUsed?: string[];
  timestamp: string;
}

export interface CommunityReport {
  id: string;
  category: string;
  description: string;
  latitude: number;
  longitude: number;
  area_label?: string;
  severity: number;
  verifications_count: number;
  status: string;
  expires_at: string;
  created_at: string;
  resolved_at?: string;
}

export interface CivicAnalytics {
  total_reports: number;
  active_or_verified: number;
  resolved_count: number;
  resolution_rate_percent: number;
  by_category: Record<string, number>;
  repeat_hotspots: string[];
  privacy_note: string;
}

export interface TrustedContact {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  email?: string;
  relationship: string;
  priority: number;
  enabled: boolean;
}

export interface GeocodeItem {
  display_name: string;
  lat: number;
  lng: number;
}

export interface RouteOption {
  id: string;
  name: string;
  distance_km: number;
  duration_mins: number;
  geometry?: [number, number][]; // [lng, lat] from OSRM
  ranking_score: number;
  is_recommended: boolean;
  explanation: string;
  context_tags: string[];
}

export interface RouteCalculateResponse {
  origin: { lat: number; lng: number };
  destination: { lat: number; lng: number };
  routes: RouteOption[];
  disclaimer: string;
}

export interface VisionAnalysisResponse {
  analyzed: boolean;
  provider: string;
  observation: string;
  gesture_detected?: string;
}
