/**
 * HeroRealCity.tsx
 *
 * Real 3D Pune city hero background — MapLibre GL JS + Maptiler vector tiles.
 * Shows actual OpenStreetMap building footprints extruded in 3D with:
 *  - Maptiler dark cinematic base map
 *  - fill-extrusion 3D buildings (real OSM heights)
 *  - Glowing cyan animated route overlay
 *  - Moving location marker
 *  - 60° cinematic camera pitch
 *  - Auto slow camera drift
 *
 * This replaces the procedural R3F city with real Pune geography.
 * Route animation is demo data layered on top of the real map.
 */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Pause, Play, Navigation, Crosshair } from 'lucide-react';
import { DEMO_JOURNEY_ROUTE } from '../map/demoRoute';
import {
  interpolateAlongRoute,
  lerpCoordinate,
  sliceRouteByProgress,
} from '../map/locationInterpolation';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useRealLocation } from '../hooks/useRealLocation';
import type { DemoState, LngLatTuple } from '../types/map';

const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY as string;

// Dark cinematic Maptiler style — real vector tiles with building & street data
const MAPTILER_DARK_STYLE = `https://api.maptiler.com/maps/streets-v2-dark/style.json?key=${MAPTILER_KEY}`;

// Dense Pune urban corridor (Deccan / FC Road / Shivajinagar) along the demo route
const PUNE_CENTER: LngLatTuple = [73.8445, 18.5192];
const PUNE_ZOOM = 15.8;
const PUNE_PITCH = 66;
const PUNE_BEARING = -32;

function createLocationMarkerElement(reducedMotion: boolean): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'sathi-hero-loc-marker';
  wrapper.setAttribute('aria-label', 'Animated location marker');
  wrapper.innerHTML = `
    <div class="sathi-loc-pulse ${reducedMotion ? 'no-pulse' : ''}"></div>
    <div class="sathi-loc-ring"></div>
    <div class="sathi-loc-dot"></div>
  `;
  return wrapper;
}

function createDestinationMarkerElement(): HTMLDivElement {
  const el = document.createElement('div');
  el.className = 'sathi-hero-dest-marker';
  el.setAttribute('aria-label', 'Route destination marker');
  el.innerHTML = `<div class="sathi-dest-core"></div>`;
  return el;
}

export const HeroRealCity: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const locMarkerRef = useRef<maplibregl.Marker | null>(null);
  const destMarkerRef = useRef<maplibregl.Marker | null>(null);
  const rafRef = useRef<number | null>(null);
  const bearingRef = useRef(PUNE_BEARING);

  const [demoState, setDemoState] = useState<DemoState>('INITIALIZING');
  const [mapFailed, setMapFailed] = useState(false);
  const [followMode, setFollowMode] = useState(true);

  const demoStateRef = useRef<DemoState>('INITIALIZING');
  const followModeRef = useRef(true);
  const realCoordsRef = useRef<LngLatTuple | null>(null);
  const currentVisualPosRef = useRef<LngLatTuple>(DEMO_JOURNEY_ROUTE.coordinates[0]);

  const reducedMotion = useReducedMotion();
  const { realLocation, requestLocation, stopLocation } = useRealLocation();

  useEffect(() => { demoStateRef.current = demoState; }, [demoState]);
  useEffect(() => { followModeRef.current = followMode; }, [followMode]);
  useEffect(() => {
    realCoordsRef.current = realLocation.coords;
    if (realLocation.coords && mapRef.current) {
      mapRef.current.easeTo({
        center: realLocation.coords,
        zoom: 15.5,
        pitch: 55,
        duration: reducedMotion ? 0 : 1200,
      });
    }
  }, [realLocation.coords, reducedMotion]);

  const handleUserInteract = useCallback(() => setFollowMode(false), []);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: MAPTILER_DARK_STYLE,
        center: PUNE_CENTER,
        zoom: PUNE_ZOOM,
        pitch: PUNE_PITCH,
        bearing: PUNE_BEARING,
        attributionControl: false,
        interactive: true,
      });
    } catch (err) {
      console.error('MapLibre init failed:', err);
      setMapFailed(true);
      setDemoState('ERROR');
      return;
    }

    mapRef.current = map;
    map.on('dragstart', handleUserInteract);
    map.on('zoomstart', handleUserInteract);
    map.on('error', (e) => {
      console.error('MapLibre error:', e?.error?.message || e);
    });

    const onLoad = () => {
      if (map.getSource('demo-route')) return;

      // Directional 3D moonlight so building facades & rooftops have crisp architectural depth
      map.setLight({
        anchor: 'viewport',
        color: '#60a5fa',
        intensity: 0.72,
        position: [1.4, 195, 42],
      });

      /* ── Clean Cinematic City (declutter noisy POI icons & labels) ── */
      const styleLayers = map.getStyle().layers || [];
      let firstSymbolId: string | undefined;
      for (const layer of styleLayers) {
        if (layer.type === 'symbol') {
          if (!firstSymbolId) firstSymbolId = layer.id;
          // Hide dense clinic/shop/transit POI icons & labels for a clean 3D architectural look
          if (
            layer.id.toLowerCase().includes('poi') ||
            layer.id.toLowerCase().includes('label') ||
            layer.id.toLowerCase().includes('place')
          ) {
            try {
              map.setLayoutProperty(layer.id, 'visibility', 'none');
            } catch {
              // ignore non-toggleable layers
            }
          }
        } else if (layer.id === 'Building 3D' || layer.id === 'Building') {
          // Hide default flat/dim building layers so our custom architectural extrusion shines
          try {
            map.setLayoutProperty(layer.id, 'visibility', 'none');
          } catch {
            // ignore
          }
        }
      }

      // Realistic architectural 3D building extrusions with vertical gradient & height variation
      if (!map.getLayer('3d-buildings')) {
        map.addLayer(
          {
            id: '3d-buildings',
            source: 'maptiler_planet',
            'source-layer': 'building',
            type: 'fill-extrusion',
            minzoom: 12,
            paint: {
              // Realistic dark architectural slate/navy tones — lets the cyan route glow!
              'fill-extrusion-color': [
                'interpolate',
                ['linear'],
                ['coalesce', ['get', 'render_height'], 10],
                0,   '#0f172a',
                12,  '#16223b',
                25,  '#1e293b',
                45,  '#1e3a5f',
                80,  '#264b7a',
                130, '#315d96',
              ],
              // Natural varied skyline heights (low-rise + tall towers)
              'fill-extrusion-height': [
                '*',
                ['coalesce', ['get', 'render_height'], 9],
                2.1,
              ],
              'fill-extrusion-base': [
                'coalesce', ['get', 'render_min_height'], 0,
              ],
              'fill-extrusion-vertical-gradient': true,
              'fill-extrusion-opacity': 0.96,
            },
          },
          firstSymbolId
        );
      }

      /* ── Route Overlay ──────────────────────────────────────────── */
      const initialCoords = reducedMotion
        ? DEMO_JOURNEY_ROUTE.coordinates
        : sliceRouteByProgress(DEMO_JOURNEY_ROUTE.coordinates, 0.45);

      map.addSource('demo-route', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: { type: 'LineString', coordinates: initialCoords },
        },
      });

      // Wide outer glow
      map.addLayer({
        id: 'demo-route-glow-outer',
        type: 'line',
        source: 'demo-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#38bdf8',
          'line-width': 22,
          'line-opacity': 0.28,
          'line-blur': 10,
        },
      });

      // Mid glow
      map.addLayer({
        id: 'demo-route-glow',
        type: 'line',
        source: 'demo-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#7dd3fc',
          'line-width': 10,
          'line-opacity': 0.65,
          'line-blur': 2.5,
        },
      });

      // Core crisp line
      map.addLayer({
        id: 'demo-route-line',
        type: 'line',
        source: 'demo-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#e0f7ff',
          'line-width': 4,
          'line-opacity': 1,
        },
      });

      /* ── Markers ────────────────────────────────────────────────── */
      const destCoord = DEMO_JOURNEY_ROUTE.coordinates[DEMO_JOURNEY_ROUTE.coordinates.length - 1];
      destMarkerRef.current = new maplibregl.Marker({ element: createDestinationMarkerElement() })
        .setLngLat(destCoord)
        .addTo(map);

      const startCoord = DEMO_JOURNEY_ROUTE.coordinates[0];
      currentVisualPosRef.current = startCoord;
      locMarkerRef.current = new maplibregl.Marker({ element: createLocationMarkerElement(reducedMotion) })
        .setLngLat(startCoord)
        .addTo(map);

      if (reducedMotion) {
        setDemoState('COMPLETED');
        return;
      }

      setDemoState('ROUTE_DRAWING');

      let routeProgress = 0.45;
      let moveProgress  = 0;
      let lastTime      = performance.now();
      let lastCameraEase = 0;

      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (!document.hidden && demoStateRef.current !== 'PAUSED') {
          if (realCoordsRef.current) {
            const nextPos = lerpCoordinate(currentVisualPosRef.current, realCoordsRef.current, 0.12);
            currentVisualPosRef.current = nextPos;
            locMarkerRef.current?.setLngLat(nextPos);
          } else if (demoStateRef.current === 'ROUTE_DRAWING') {
            routeProgress += dt * 0.36;
            if (routeProgress >= 1) {
              routeProgress = 1;
              setDemoState('MOVING');
            }
            const src = map.getSource('demo-route') as maplibregl.GeoJSONSource | undefined;
            src?.setData({
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: sliceRouteByProgress(DEMO_JOURNEY_ROUTE.coordinates, routeProgress),
              },
            });
          } else if (demoStateRef.current === 'MOVING') {
            moveProgress += dt * 0.048;
            if (moveProgress >= 1) moveProgress = 0;

            const pos = interpolateAlongRoute(DEMO_JOURNEY_ROUTE.coordinates, moveProgress);
            currentVisualPosRef.current = pos;
            locMarkerRef.current?.setLngLat(pos);

            // Very slow bearing drift for cinematic feel
            if (!realCoordsRef.current) {
              bearingRef.current += dt * 0.4;
            }

            if (followModeRef.current && now - lastCameraEase > 700) {
              lastCameraEase = now;
              map.easeTo({
                center: pos,
                bearing: bearingRef.current,
                duration: 650,
                easing: (t) => t,
              });
            }
          }
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    map.on('style.load', onLoad);
    map.on('load', onLoad);
    if (map.isStyleLoaded()) {
      onLoad();
    }

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      locMarkerRef.current?.remove();
      destMarkerRef.current?.remove();
      map.remove();
      mapRef.current = null;
    };
  }, [reducedMotion, handleUserInteract]);

  const handleTogglePause = () => {
    setDemoState((prev) => (prev === 'PAUSED' ? 'MOVING' : 'PAUSED'));
  };

  const handleRecenter = () => {
    setFollowMode(true);
    const target = realCoordsRef.current || currentVisualPosRef.current;
    mapRef.current?.easeTo({
      center: target,
      zoom: realCoordsRef.current ? 15.5 : PUNE_ZOOM,
      pitch: PUNE_PITCH,
      bearing: bearingRef.current,
      duration: 900,
    });
  };

  const isRealGpsActive = realLocation.status === 'LOCATION_AVAILABLE';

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
      {/* MapLibre Canvas — real 3D Pune */}
      {!mapFailed && (
        <div
          ref={containerRef}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
      )}

      {/* Readability gradient — only scrim behind left text, clear 3D city on right */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'linear-gradient(90deg, rgba(11,13,33,0.78) 0%, rgba(11,13,33,0.44) 38%, rgba(11,13,33,0.0) 68%), ' +
            'linear-gradient(180deg, rgba(11,13,33,0.28) 0%, rgba(11,13,33,0.00) 35%, rgba(11,13,33,0.68) 100%)',
        }}
      />

      {/* Controls pill */}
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
              background: isRealGpsActive ? '#10b981' : '#38bdf8',
            }}
          />
          {isRealGpsActive
            ? `REAL GPS (±${Math.round(realLocation.accuracyMeters || 15)}m)`
            : realLocation.status === 'REQUESTING_LOCATION'
            ? 'REQUESTING GPS...'
            : realLocation.status === 'LOCATION_PERMISSION_DENIED'
            ? 'GPS DENIED • DEMO JOURNEY'
            : '🏙️ PUNE 3D • DEMO JOURNEY'}
        </span>

        {!isRealGpsActive && !reducedMotion && (
          <button
            type="button"
            onClick={handleTogglePause}
            style={{
              background: 'rgba(255,255,255,0.08)', border: 'none', color: '#f8fafc',
              borderRadius: 999, padding: '3px 8px', cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.72rem',
            }}
            title={demoState === 'PAUSED' ? 'Resume Demo' : 'Pause Demo'}
          >
            {demoState === 'PAUSED' ? <Play size={11} /> : <Pause size={11} />}
            <span>{demoState === 'PAUSED' ? 'Resume' : 'Pause'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleRecenter}
          style={{
            background: 'rgba(255,255,255,0.08)', border: 'none', color: '#f8fafc',
            borderRadius: 999, padding: '3px 8px', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.72rem',
          }}
          title="Recenter on Pune"
        >
          <Crosshair size={11} />
          <span>Recenter</span>
        </button>

        <button
          type="button"
          onClick={isRealGpsActive ? stopLocation : requestLocation}
          style={{
            background: isRealGpsActive ? 'rgba(16,185,129,0.25)' : 'rgba(56,189,248,0.2)',
            border: `1px solid ${isRealGpsActive ? '#10b981' : '#38bdf8'}`,
            color: '#f8fafc', borderRadius: 999, padding: '3px 10px', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', fontWeight: 600,
          }}
        >
          <Navigation size={11} />
          <span>{isRealGpsActive ? 'Exit Real GPS' : 'Enable Real GPS'}</span>
        </button>
      </div>

      {/* Map credit */}
      <div
        style={{
          position: 'absolute', bottom: 16, left: 16, zIndex: 20,
          fontSize: '0.65rem', color: 'rgba(148,163,184,0.5)',
          fontStyle: 'italic', pointerEvents: 'none',
        }}
      >
        Real 3D Pune — © OpenStreetMap contributors © Maptiler • Route is demo data
      </div>
    </div>
  );
};
