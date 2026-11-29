import React, { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Pause, Play, Crosshair, Navigation } from 'lucide-react';
import { DEMO_JOURNEY_ROUTE } from '../map/demoRoute';
import {
  interpolateAlongRoute,
  lerpCoordinate,
  sliceRouteByProgress,
} from '../map/locationInterpolation';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useRealLocation } from '../hooks/useRealLocation';
import type { DemoState, LngLatTuple } from '../types/map';

const DARK_VECTOR_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

const DARK_RASTER_FALLBACK_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    'carto-dark': {
      type: 'raster',
      tiles: ['https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    },
  },
  layers: [
    {
      id: 'carto-dark-layer',
      type: 'raster',
      source: 'carto-dark',
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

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

export const HeroMapBackground: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const locMarkerRef = useRef<maplibregl.Marker | null>(null);
  const destMarkerRef = useRef<maplibregl.Marker | null>(null);
  const rafRef = useRef<number | null>(null);

  const [demoState, setDemoState] = useState<DemoState>('INITIALIZING');
  const [followMode, setFollowMode] = useState<boolean>(true);
  const [mapFailed, setMapFailed] = useState<boolean>(false);

  const demoStateRef = useRef<DemoState>('INITIALIZING');
  const followModeRef = useRef<boolean>(true);
  const realCoordsRef = useRef<LngLatTuple | null>(null);
  const currentVisualPosRef = useRef<LngLatTuple>(DEMO_JOURNEY_ROUTE.coordinates[0]);

  const reducedMotion = useReducedMotion();
  const { realLocation, requestLocation, stopLocation } = useRealLocation();

  useEffect(() => {
    demoStateRef.current = demoState;
  }, [demoState]);

  useEffect(() => {
    followModeRef.current = followMode;
  }, [followMode]);

  useEffect(() => {
    realCoordsRef.current = realLocation.coords;
    if (realLocation.coords && mapRef.current) {
      mapRef.current.easeTo({
        center: realLocation.coords,
        zoom: 15,
        duration: reducedMotion ? 0 : 1100,
      });
    }
  }, [realLocation.coords, reducedMotion]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: DARK_VECTOR_STYLE,
        center: DEMO_JOURNEY_ROUTE.center,
        zoom: DEMO_JOURNEY_ROUTE.zoom,
        pitch: 28,
        bearing: -10,
        attributionControl: false,
        interactive: true,
      });
    } catch {
      setMapFailed(true);
      setDemoState('ERROR');
      return;
    }

    mapRef.current = map;

    // Yield follow mode if user manually explores the map
    const handleUserInteract = () => {
      setFollowMode(false);
    };
    map.on('dragstart', handleUserInteract);
    map.on('zoomstart', handleUserInteract);

    let fallbackAttempted = false;
    map.on('error', () => {
      if (!fallbackAttempted) {
        fallbackAttempted = true;
        try {
          map.setStyle(DARK_RASTER_FALLBACK_STYLE);
        } catch {
          setMapFailed(true);
          setDemoState('ERROR');
        }
      }
    });

    const setupLayersAndAnimation = () => {
      if (map.getSource('demo-route')) return;

      const initialCoords = reducedMotion
        ? DEMO_JOURNEY_ROUTE.coordinates
        : DEMO_JOURNEY_ROUTE.coordinates.slice(0, 2);

      map.addSource('demo-route', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: initialCoords,
          },
        },
      });

      // Soft outer cyan/violet glow
      map.addLayer({
        id: 'demo-route-glow',
        type: 'line',
        source: 'demo-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#38bdf8',
          'line-width': 10,
          'line-opacity': 0.22,
          'line-blur': 6,
        },
      });

      // Crisp primary route line
      map.addLayer({
        id: 'demo-route-line',
        type: 'line',
        source: 'demo-route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#38bdf8',
          'line-width': 3.5,
          'line-opacity': 0.92,
        },
      });

      // Destination Marker
      const destCoord =
        DEMO_JOURNEY_ROUTE.coordinates[DEMO_JOURNEY_ROUTE.coordinates.length - 1];
      destMarkerRef.current = new maplibregl.Marker({
        element: createDestinationMarkerElement(),
      })
        .setLngLat(destCoord)
        .addTo(map);

      // Moving Location Marker
      const startCoord = DEMO_JOURNEY_ROUTE.coordinates[0];
      currentVisualPosRef.current = startCoord;
      locMarkerRef.current = new maplibregl.Marker({
        element: createLocationMarkerElement(reducedMotion),
      })
        .setLngLat(startCoord)
        .addTo(map);

      if (reducedMotion) {
        setDemoState('COMPLETED');
        return;
      }

      setDemoState('ROUTE_DRAWING');

      let routeProgress = 0;
      let moveProgress = 0;
      let lastTime = performance.now();
      let lastCameraEase = 0;

      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (!document.hidden && demoStateRef.current !== 'PAUSED') {
          // Real GPS Opt-In Mode: smoothly interpolate marker toward real GPS fix
          if (realCoordsRef.current) {
            const nextPos = lerpCoordinate(
              currentVisualPosRef.current,
              realCoordsRef.current,
              0.12
            );
            currentVisualPosRef.current = nextPos;
            locMarkerRef.current?.setLngLat(nextPos);
          } else if (demoStateRef.current === 'ROUTE_DRAWING') {
            routeProgress += dt * 0.36; // ~2.8s route reveal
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
                coordinates: sliceRouteByProgress(
                  DEMO_JOURNEY_ROUTE.coordinates,
                  routeProgress
                ),
              },
            });
          } else if (demoStateRef.current === 'MOVING') {
            moveProgress += dt * 0.048; // ~21s smooth journey traversal
            if (moveProgress >= 1) {
              moveProgress = 0; // Seamless loop
            }
            const pos = interpolateAlongRoute(DEMO_JOURNEY_ROUTE.coordinates, moveProgress);
            currentVisualPosRef.current = pos;
            locMarkerRef.current?.setLngLat(pos);

            // Subtle camera follow every 650ms without jarring jumps
            if (followModeRef.current && now - lastCameraEase > 650) {
              lastCameraEase = now;
              map.easeTo({
                center: pos,
                duration: 600,
                easing: (t) => t,
              });
            }
          }
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    map.on('load', setupLayersAndAnimation);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      locMarkerRef.current?.remove();
      destMarkerRef.current?.remove();
      map.remove();
      mapRef.current = null;
    };
  }, [reducedMotion]);

  const handleTogglePause = () => {
    setDemoState((prev) => (prev === 'PAUSED' ? 'MOVING' : 'PAUSED'));
  };

  const handleRecenter = () => {
    setFollowMode(true);
    const target = realCoordsRef.current || currentVisualPosRef.current;
    mapRef.current?.easeTo({
      center: target,
      zoom: realCoordsRef.current ? 15 : DEMO_JOURNEY_ROUTE.zoom,
      pitch: 28,
      duration: 800,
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
        background: 'linear-gradient(160deg, #0b0d21 0%, #131633 60%, #1b1e42 100%)',
      }}
    >
      {/* MapLibre Canvas */}
      {!mapFailed && (
        <div
          ref={containerRef}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
      )}

      {/* Readability Gradient Overlay (never blocks foreground, keeps map visible) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'linear-gradient(90deg, rgba(11,13,33,0.90) 0%, rgba(11,13,33,0.68) 48%, rgba(11,13,33,0.58) 100%), linear-gradient(180deg, rgba(11,13,33,0.55) 0%, rgba(11,13,33,0.18) 50%, rgba(11,13,33,0.94) 100%)',
        }}
      />

      {/* Unobtrusive Map Status & Controls Pill */}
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
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: isRealGpsActive ? '#10b981' : '#38bdf8',
            }}
          />
          {isRealGpsActive
            ? `REAL GPS (±${Math.round(realLocation.accuracyMeters || 15)}m)`
            : realLocation.status === 'REQUESTING_LOCATION'
            ? 'REQUESTING GPS...'
            : realLocation.status === 'LOCATION_PERMISSION_DENIED'
            ? 'GPS DENIED • DEMO JOURNEY'
            : 'DEMO JOURNEY • SIMULATED LOCATION'}
        </span>

        {!isRealGpsActive && !reducedMotion && (
          <button
            type="button"
            onClick={handleTogglePause}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: 'none',
              color: '#f8fafc',
              borderRadius: 999,
              padding: '3px 8px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.72rem',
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
            background: 'rgba(255,255,255,0.08)',
            border: 'none',
            color: '#f8fafc',
            borderRadius: 999,
            padding: '3px 8px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: '0.72rem',
          }}
          title="Recenter Map"
        >
          <Crosshair size={11} />
          <span>Recenter</span>
        </button>

        <button
          type="button"
          onClick={isRealGpsActive ? stopLocation : requestLocation}
          style={{
            background: isRealGpsActive ? 'rgba(16, 185, 129, 0.25)' : 'rgba(56, 189, 248, 0.2)',
            border: `1px solid ${isRealGpsActive ? '#10b981' : '#38bdf8'}`,
            color: '#f8fafc',
            borderRadius: 999,
            padding: '3px 10px',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: '0.72rem',
            fontWeight: 600,
          }}
        >
          <Navigation size={11} />
          <span>{isRealGpsActive ? 'Exit Real GPS' : 'Explore With My Location'}</span>
        </button>
      </div>
    </div>
  );
};
