/**
 * useRouteAnimation.ts
 * Hook managing route reveal progress, marker movement, and loop reset.
 */
import { useRef, useState, useEffect } from 'react';
import { interpolateRoute } from './demoCity3DRoute';
import type { Vec3 } from './demoCity3DRoute';

export type AnimPhase = 'IDLE' | 'DRAWING' | 'MOVING' | 'PAUSED';

interface RouteAnimState {
  phase: AnimPhase;
  routeProgress: number;   // 0..1 — how much of the route is drawn
  markerPos: Vec3;         // current 3D position of the moving marker
  markerProgress: number;  // 0..1 — position along the full route
  paused: boolean;
  togglePause: () => void;
}

const ROUTE_DRAW_DURATION = 2.6;   // seconds to fully reveal the route
const MOVE_LOOP_DURATION  = 20;    // seconds for one full marker traversal

export function useRouteAnimation(reducedMotion: boolean): RouteAnimState {
  const [phase, setPhase]            = useState<AnimPhase>('IDLE');
  const [routeProgress, setRouteP]   = useState(reducedMotion ? 1 : 0);
  const [markerProgress, setMarkerP] = useState(0);
  const [paused, setPaused]          = useState(false);

  const rafRef      = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const phaseRef    = useRef<AnimPhase>('IDLE');
  const pausedRef   = useRef(false);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { pausedRef.current = paused; }, [paused]);

  useEffect(() => {
    if (reducedMotion) {
      setPhase('MOVING');
      setRouteP(1);
      setMarkerP(0);
      return;
    }

    setPhase('DRAWING');
    lastTimeRef.current = performance.now();

    let routeAcc  = 0;
    let markerAcc = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;

      if (!document.hidden && !pausedRef.current) {
        if (phaseRef.current === 'DRAWING') {
          routeAcc += dt / ROUTE_DRAW_DURATION;
          if (routeAcc >= 1) {
            routeAcc = 1;
            setPhase('MOVING');
          }
          setRouteP(routeAcc);
        } else if (phaseRef.current === 'MOVING') {
          markerAcc = (markerAcc + dt / MOVE_LOOP_DURATION) % 1;
          setMarkerP(markerAcc);
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [reducedMotion]);

  const togglePause = () => setPaused((p) => !p);

  const markerPos = interpolateRoute(markerProgress);

  return { phase, routeProgress, markerPos, markerProgress, paused, togglePause };
}
