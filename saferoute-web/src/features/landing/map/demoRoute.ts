import type { DemoRouteConfig } from '../types/map';

/**
 * Deliberate, predefined GeoJSON LineString corridor (Pune: Swargate -> Deccan -> Shivajinagar -> Koregaon Park).
 * Used strictly for the clearly labeled Demo Journey landing-page visualization without requiring GPS permission.
 */
export const DEMO_JOURNEY_ROUTE: DemoRouteConfig = {
  id: 'pune-demo-corridor-01',
  label: 'Swargate to Koregaon Park (Demo Corridor)',
  center: [73.858, 18.518],
  zoom: 13.4,
  coordinates: [
    [73.8529, 18.5005], // Swargate
    [73.8508, 18.5048],
    [73.8475, 18.5095], // Tilak Road / SP College
    [73.8442, 18.5142], // Alka Talkies
    [73.8415, 18.5186], // Deccan Gymkhana
    [73.8412, 18.5234], // FC Road
    [73.8468, 18.5284], // Shivajinagar
    [73.8552, 18.5318], // Sangamwadi
    [73.8665, 18.5335], // Bund Garden
    [73.8792, 18.5362], // Koregaon Park
  ],
};
