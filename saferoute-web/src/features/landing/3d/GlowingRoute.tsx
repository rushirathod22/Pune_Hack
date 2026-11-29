/**
 * GlowingRoute.tsx
 * Renders an animated glowing cyan route above the procedural city.
 * Uses @react-three/drei's <Line> for anti-aliased smooth line rendering.
 */
import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import { DEMO_CITY_ROUTE } from './demoCity3DRoute';
import type { Vec3 } from './demoCity3DRoute';

interface GlowingRouteProps {
  /** Progress 0..1: how much of the route is revealed */
  progress: number;
}

/** Slice the route waypoints by progress fraction */
function sliceRoute(waypoints: Vec3[], progress: number): Vec3[] {
  if (progress <= 0) return [waypoints[0], waypoints[0]];
  if (progress >= 1) return waypoints;

  const totalSegs = waypoints.length - 1;
  const scaledP = progress * totalSegs;
  const fullSegs = Math.floor(scaledP);
  const segT = scaledP - fullSegs;

  const sliced: Vec3[] = waypoints.slice(0, fullSegs + 1);

  // Interpolate the partial last segment
  const a = waypoints[fullSegs];
  const b = waypoints[Math.min(fullSegs + 1, totalSegs)];
  const partial: Vec3 = [
    a[0] + (b[0] - a[0]) * segT,
    a[1] + (b[1] - a[1]) * segT,
    a[2] + (b[2] - a[2]) * segT,
  ];
  sliced.push(partial);
  return sliced.length >= 2 ? sliced : [waypoints[0], waypoints[0]];
}

export function GlowingRoute({ progress }: GlowingRouteProps) {
  const visiblePoints = useMemo(
    () => sliceRoute(DEMO_CITY_ROUTE, progress),
    [progress]
  );

  if (visiblePoints.length < 2) return null;

  return (
    <group>
      {/* Outer glow — wider, more transparent */}
      <Line
        points={visiblePoints}
        color="#38bdf8"
        lineWidth={6}
        transparent
        opacity={0.18}
      />
      {/* Mid glow */}
      <Line
        points={visiblePoints}
        color="#7dd3fc"
        lineWidth={3}
        transparent
        opacity={0.45}
      />
      {/* Core crisp line */}
      <Line
        points={visiblePoints}
        color="#bae6fd"
        lineWidth={1.5}
        transparent
        opacity={0.95}
      />
    </group>
  );
}
