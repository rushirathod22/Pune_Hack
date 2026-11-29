import type { LngLatTuple } from '../types/map';

/**
 * Computes a progressive slice of a LineString coordinate array for progress in [0, 1].
 * Returns at least 2 coordinates for valid GeoJSON LineString rendering.
 */
export function sliceRouteByProgress(
  coordinates: LngLatTuple[],
  progress: number
): LngLatTuple[] {
  if (coordinates.length < 2) return coordinates;
  const clamped = Math.max(0.001, Math.min(1, progress));
  const totalSegments = coordinates.length - 1;
  const exactPos = clamped * totalSegments;
  const segIndex = Math.min(totalSegments - 1, Math.floor(exactPos));
  const segT = exactPos - segIndex;

  const sliced = coordinates.slice(0, segIndex + 1);
  const start = coordinates[segIndex];
  const end = coordinates[segIndex + 1];

  const interp: LngLatTuple = [
    start[0] + (end[0] - start[0]) * segT,
    start[1] + (end[1] - start[1]) * segT,
  ];
  sliced.push(interp);
  return sliced;
}

/**
 * Interpolates a single [lng, lat] point along the route for progress in [0, 1].
 */
export function interpolateAlongRoute(
  coordinates: LngLatTuple[],
  progress: number
): LngLatTuple {
  if (coordinates.length === 0) return [73.8529, 18.5005];
  if (coordinates.length === 1) return coordinates[0];

  const clamped = Math.max(0, Math.min(1, progress));
  const totalSegments = coordinates.length - 1;
  const exactPos = clamped * totalSegments;
  const segIndex = Math.min(totalSegments - 1, Math.floor(exactPos));
  const segT = exactPos - segIndex;

  const start = coordinates[segIndex];
  const end = coordinates[segIndex + 1];

  return [
    start[0] + (end[0] - start[0]) * segT,
    start[1] + (end[1] - start[1]) * segT,
  ];
}

/**
 * Linearly interpolates between two coordinates for smooth real-GPS marker motion.
 */
export function lerpCoordinate(
  from: LngLatTuple,
  to: LngLatTuple,
  alpha: number
): LngLatTuple {
  const t = Math.max(0, Math.min(1, alpha));
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
}
