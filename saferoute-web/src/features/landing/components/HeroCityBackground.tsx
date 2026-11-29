/**
 * HeroCityBackground.tsx
 *
 * 3D cinematic hero background for SafeRoute Sathi.
 * Replaces HeroMapBackground.tsx in SaaSLandingPage.tsx.
 *
 * Uses React Three Fiber (<Canvas>) with:
 *  - ProceduralCity   — ~180 seeded dark buildings
 *  - GlowingRoute     — animated cyan route reveal
 *  - LocationMarker   — moving sphere along route
 *  - DestinationBeacon — pulsing purple destination
 *  - CityScene        — composes all + slow camera orbit
 *
 * Falls back to a dark gradient if WebGL is unavailable.
 * Respects prefers-reduced-motion.
 *
 * ⚠️ DEMO SCENE — 3D city and route are procedural, NOT real navigation data.
 */
import React, { Component, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Pause, Play, Navigation } from 'lucide-react';
import { CityScene } from '../3d/CityScene';
import { useRouteAnimation } from '../3d/useRouteAnimation';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useRealLocation } from '../hooks/useRealLocation';

// ─── WebGL Error Boundary ───────────────────────────────────────────────────
interface EBState { hasError: boolean }
class WebGLErrorBoundary extends Component<{ children: React.ReactNode }, EBState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(160deg, #0b0d21 0%, #131633 55%, #1b1e42 100%)',
        }} />
      );
    }
    return this.props.children;
  }
}

// ─── Controls pill (outside Canvas — normal DOM) ───────────────────────────
function ControlsPill({
  paused,
  onTogglePause,
  reducedMotion,
  isRealGps,
  gpsLabel,
  onToggleGps,
}: {
  paused: boolean;
  onTogglePause: () => void;
  reducedMotion: boolean;
  isRealGps: boolean;
  gpsLabel: string;
  onToggleGps: () => void;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        right: 24,
        zIndex: 20,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap',
        background: 'rgba(15, 23, 42, 0.82)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(148, 163, 184, 0.25)',
        borderRadius: 999,
        padding: '6px 12px',
        fontSize: '0.74rem',
        color: '#cbd5e1',
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
        <span
          style={{
            width: 8, height: 8, borderRadius: '50%',
            background: isRealGps ? '#10b981' : '#38bdf8',
          }}
        />
        {gpsLabel}
      </span>

      {!reducedMotion && (
        <button
          type="button"
          onClick={onTogglePause}
          style={{
            background: 'rgba(255,255,255,0.08)', border: 'none', color: '#f8fafc',
            borderRadius: 999, padding: '3px 8px', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.72rem',
          }}
          title={paused ? 'Resume 3D Demo' : 'Pause 3D Demo'}
        >
          {paused ? <Play size={11} /> : <Pause size={11} />}
          <span>{paused ? 'Resume' : 'Pause'}</span>
        </button>
      )}

      <button
        type="button"
        onClick={onToggleGps}
        style={{
          background: isRealGps ? 'rgba(16,185,129,0.25)' : 'rgba(56,189,248,0.2)',
          border: `1px solid ${isRealGps ? '#10b981' : '#38bdf8'}`,
          color: '#f8fafc', borderRadius: 999, padding: '3px 10px', cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', gap: 4,
          fontSize: '0.72rem', fontWeight: 600,
        }}
      >
        <Navigation size={11} />
        <span>{isRealGps ? 'Exit Real GPS' : 'Enable Real GPS'}</span>
      </button>
    </div>
  );
}

// ─── Main exported component ────────────────────────────────────────────────
export function HeroCityBackground() {
  const reducedMotion = useReducedMotion();
  const { routeProgress, markerPos, paused, togglePause } = useRouteAnimation(reducedMotion);
  const { realLocation, requestLocation, stopLocation } = useRealLocation();

  const isRealGps = realLocation.status === 'LOCATION_AVAILABLE';
  const gpsLabel = isRealGps
    ? `REAL GPS (±${Math.round(realLocation.accuracyMeters || 15)}m)`
    : realLocation.status === 'REQUESTING_LOCATION'
    ? 'REQUESTING GPS...'
    : realLocation.status === 'LOCATION_PERMISSION_DENIED'
    ? 'GPS DENIED • 3D DEMO'
    : 'DEMO JOURNEY • 3D CITY • SIMULATED';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        overflow: 'hidden',
        background: 'linear-gradient(160deg, #0b0d21 0%, #131633 55%, #1b1e42 100%)',
      }}
    >
      {/* 3D Canvas — full bleed */}
      <WebGLErrorBoundary>
        <Canvas
          camera={{ position: [0, 14, 22], fov: 65, near: 0.1, far: 120 }}
          gl={{ antialias: true, alpha: false }}
          shadows={false}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          dpr={[1, 1.5]}
        >
          <Suspense fallback={null}>
            <CityScene
              routeProgress={routeProgress}
              markerPos={markerPos}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>

      {/* Readability gradient overlay — much lighter so 3D shows through */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'linear-gradient(90deg, rgba(11,13,33,0.60) 0%, rgba(11,13,33,0.15) 50%, rgba(11,13,33,0.05) 100%), ' +
            'linear-gradient(180deg, rgba(11,13,33,0.30) 0%, rgba(11,13,33,0.00) 40%, rgba(11,13,33,0.65) 100%)',
        }}
      />

      {/* Controls pill */}
      <ControlsPill
        paused={paused}
        onTogglePause={togglePause}
        reducedMotion={reducedMotion}
        isRealGps={isRealGps}
        gpsLabel={gpsLabel}
        onToggleGps={isRealGps ? stopLocation : requestLocation}
      />

      {/* 3D demo label — small disclaimer */}
      <div
        style={{
          position: 'absolute',
          bottom: 16,
          left: 16,
          zIndex: 20,
          fontSize: '0.65rem',
          color: 'rgba(148,163,184,0.5)',
          fontStyle: 'italic',
          pointerEvents: 'none',
        }}
      >
        3D Procedural City — Demo Scene (not real map data)
      </div>
    </div>
  );
}
