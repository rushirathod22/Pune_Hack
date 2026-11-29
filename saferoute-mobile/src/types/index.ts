export type ScreenName =
  | 'Splash'
  | 'Onboarding'
  | 'Auth'
  | 'Home'
  | 'RouteSelection'
  | 'ActiveJourney'
  | 'EmergencyStatus'
  | 'Contacts'
  | 'Settings';

export interface Profile {
  id: string;
  display_name: string;
  email: string;
  phone?: string;
  preferred_language: string;
}

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  relationship: string;
  priority: number;
  enabled: boolean;
}

export interface RoutePreferences {
  prioritize_lighting: boolean;
  prioritize_public_activity: boolean;
  avoid_isolated_stretches: boolean;
  prefer_transit_proximity: boolean;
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
  ranking_score: number;
  is_recommended: boolean;
  explanation: string;
  context_tags: string[];
}

export interface Journey {
  id: string;
  origin_lat: number;
  origin_lng: number;
  origin_label: string;
  destination_lat: number;
  destination_lng: number;
  destination_label: string;
  distance_km?: number;
  estimated_duration_mins?: number;
  status: string;
}

export interface EmergencyAttempt {
  id: string;
  attempt_type: string;
  status: string;
  details?: string;
  started_at: string;
}

export interface EmergencyDetail {
  emergency: {
    id: string;
    status: string;
    trigger_type: string;
    started_at: string;
  };
  sharing_token?: string;
  sharing_url?: string;
  attempts: EmergencyAttempt[];
}

export type GestureSensitivity = 'LOW' | 'MEDIUM' | 'HIGH';
