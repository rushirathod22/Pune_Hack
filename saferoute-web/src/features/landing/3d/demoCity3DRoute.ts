/**
 * demoCity3DRoute.ts
 *
 * ⚠️ DEMO DATA — NOT REAL NAVIGATION DATA ⚠️
 * These are procedurally placed 3D waypoints for a fictional city demo scene.
 * They are NOT derived from any real geographic coordinates or routing engine.
 * SafeRoute Sathi's real routing uses OSRM with OpenStreetMap data.
 */

export type Vec3 = [number, number, number];

/** Demo route waypoints above the procedural city (x, y, z in Three.js world units).
 *  Y is elevation (floating ~0.6 units above city ground plane).
 */
export const DEMO_CITY_ROUTE: Vec3[] = [
  [-12, 0.6, 10],
  [-10, 0.6, 7],
  [-7,  0.6, 5],
  [-4,  0.6, 3],
  [-1,  0.6, 1],
  [2,   0.6, -1],
  [5,   0.6, -3],
  [7,   0.6, -6],
  [9,   0.6, -8],
  [11,  0.6, -11],
];

/** Start point (first waypoint) */
export const ROUTE_START: Vec3 = DEMO_CITY_ROUTE[0];

/** End point / destination beacon */
export const ROUTE_END: Vec3 = DEMO_CITY_ROUTE[DEMO_CITY_ROUTE.length - 1];

/** Interpolate a position along the route by progress [0..1] */
export function interpolateRoute(progress: number): Vec3 {
  if (progress <= 0) return DEMO_CITY_ROUTE[0];
  if (progress >= 1) return DEMO_CITY_ROUTE[DEMO_CITY_ROUTE.length - 1];

  const segments = DEMO_CITY_ROUTE.length - 1;
  const scaledProgress = progress * segments;
  const segIndex = Math.floor(scaledProgress);
  const segT = scaledProgress - segIndex;

  const a = DEMO_CITY_ROUTE[Math.min(segIndex, segments)];
  const b = DEMO_CITY_ROUTE[Math.min(segIndex + 1, segments)];

  return [
    a[0] + (b[0] - a[0]) * segT,
    a[1] + (b[1] - a[1]) * segT,
    a[2] + (b[2] - a[2]) * segT,
  ];
}
