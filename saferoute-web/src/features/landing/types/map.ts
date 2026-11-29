export type LngLatTuple = [number, number]; // [lng, lat]

export type DemoState =
  | 'INITIALIZING'
  | 'READY'
  | 'ROUTE_DRAWING'
  | 'MOVING'
  | 'PAUSED'
  | 'COMPLETED'
  | 'ERROR';

export type RealLocationStatus =
  | 'LOCATION_NOT_ENABLED'
  | 'REQUESTING_LOCATION'
  | 'LOCATION_AVAILABLE'
  | 'LOCATION_UNAVAILABLE'
  | 'LOCATION_STALE'
  | 'LOCATION_PERMISSION_DENIED';

export interface RealLocationState {
  status: RealLocationStatus;
  coords: LngLatTuple | null;
  accuracyMeters: number | null;
  errorMessage: string | null;
}

export interface DemoRouteConfig {
  id: string;
  label: string;
  center: LngLatTuple;
  zoom: number;
  coordinates: LngLatTuple[];
}
