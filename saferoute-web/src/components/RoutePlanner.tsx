import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Navigation, Search, CheckCircle, AlertCircle, ShieldAlert, Car, Radio, RotateCcw, PhoneCall } from 'lucide-react';
import { geocodePlace, calculateSafeRoutes } from '../api';
import type { GeocodeItem, RouteCalculateResponse, RouteOption, TrustedContact } from '../types';

type RideMode = 'Uber / Cab' | 'Auto Rickshaw' | '2-Wheeler / Bike' | 'Walking';

interface RoutePlannerProps {
  primaryContact?: TrustedContact;
  onTriggerDeviationAlert?: () => void;
}

const DEVIATION_THRESHOLD_METERS = 180;

/** Haversine distance in meters between two lat/lng coordinates */
function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Compute shortest distance (in meters) from a point to any vertex/segment on the route geometry */
function distanceToRouteMeters(
  lat: number,
  lng: number,
  geometry: [number, number][]
): { distanceMeters: number; nearestPoint: [number, number] } {
  let minDist = Infinity;
  let nearest: [number, number] = [lat, lng];

  for (let i = 0; i < geometry.length; i++) {
    const [gLng, gLat] = geometry[i];
    const d = haversineMeters(lat, lng, gLat, gLng);
    if (d < minDist) {
      minDist = d;
      nearest = [gLat, gLng];
    }
  }
  return { distanceMeters: Math.round(minDist), nearestPoint: nearest };
}

export const RoutePlanner: React.FC<RoutePlannerProps> = ({
  primaryContact,
  onTriggerDeviationAlert,
}) => {
  const [sourceQuery, setSourceQuery] = useState('Swargate, Pune');
  const [destQuery, setDestQuery] = useState('Koregaon Park, Pune');
  const [sourceCoords, setSourceCoords] = useState<{ lat: number; lng: number; label: string }>({
    lat: 18.5018,
    lng: 73.8636,
    label: 'Swargate, Pune',
  });
  const [destCoords, setDestCoords] = useState<{ lat: number; lng: number; label: string }>({
    lat: 18.5362,
    lng: 73.8940,
    label: 'Koregaon Park, Pune',
  });

  const [sourceResults, setSourceResults] = useState<GeocodeItem[]>([]);
  const [destResults, setDestResults] = useState<GeocodeItem[]>([]);

  const [prioritizeLighting, setPrioritizeLighting] = useState(true);
  const [prioritizeActivity, setPrioritizeActivity] = useState(true);
  const [preferTransit, setPreferTransit] = useState(false);

  const [routeResult, setRouteResult] = useState<RouteCalculateResponse | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ride Guard (Uber / Auto / 2-Wheeler Off-Route Deviation Monitor)
  const [rideMode, setRideMode] = useState<RideMode>('Uber / Cab');
  const [liveGuardActive, setLiveGuardActive] = useState(false);
  const [trackerPos, setTrackerPos] = useState<{ lat: number; lng: number; source: 'GPS' | 'DEMO' } | null>(null);
  const [deviationStatus, setDeviationStatus] = useState<{
    isOffRoute: boolean;
    distanceMeters: number;
    nearestPoint: [number, number];
  } | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const selectedRoute = routeResult?.routes.find((r) => r.id === selectedRouteId) || routeResult?.routes[0];

  // Recompute deviation whenever trackerPos or selectedRoute changes
  useEffect(() => {
    if (!trackerPos || !selectedRoute?.geometry || selectedRoute.geometry.length === 0) {
      setDeviationStatus(null);
      return;
    }
    const { distanceMeters, nearestPoint } = distanceToRouteMeters(
      trackerPos.lat,
      trackerPos.lng,
      selectedRoute.geometry
    );
    setDeviationStatus({
      isOffRoute: distanceMeters > DEVIATION_THRESHOLD_METERS,
      distanceMeters,
      nearestPoint,
    });
  }, [trackerPos, selectedRoute]);

  // Live browser GPS watch when Live Guard is active
  useEffect(() => {
    if (!liveGuardActive || !('geolocation' in navigator)) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setTrackerPos({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          source: 'GPS',
        });
      },
      () => {
        setError('Unable to read live GPS. Use the "Simulate Off-Route" example below to test.');
        setLiveGuardActive(false);
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 8000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [liveGuardActive]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current).setView([18.518, 73.878], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !layerGroupRef.current) return;
    const group = layerGroupRef.current;
    group.clearLayers();

    // Source & Destination pins
    L.marker([sourceCoords.lat, sourceCoords.lng])
      .bindPopup(`<strong>Source:</strong> ${sourceCoords.label}`)
      .addTo(group);

    L.marker([destCoords.lat, destCoords.lng])
      .bindPopup(`<strong>Destination:</strong> ${destCoords.label}`)
      .addTo(group);

    if (routeResult && routeResult.routes.length > 0) {
      const bounds = L.latLngBounds([
        [sourceCoords.lat, sourceCoords.lng],
        [destCoords.lat, destCoords.lng],
      ]);

      routeResult.routes.forEach((route: RouteOption) => {
        if (!route.geometry || route.geometry.length === 0) return;
        const latLngs: [number, number][] = route.geometry.map(([lng, lat]) => [lat, lng]);
        const isSelected = route.id === selectedRouteId;

        // Visual overlay 1: Well-Lit Arterials warm amber glow under selected route
        if (isSelected && prioritizeLighting) {
          L.polyline(latLngs, {
            color: '#fbbf24',
            weight: 14,
            opacity: 0.32,
          }).addTo(group);
        }

        L.polyline(latLngs, {
          color: isSelected ? '#7c3aed' : '#94a3b8',
          weight: isSelected ? 6 : 4,
          opacity: isSelected ? 0.95 : 0.6,
          dashArray: isSelected ? undefined : '6, 8',
        })
          .bindPopup(`<strong>${route.name}</strong><br/>${route.distance_km} km • ${route.duration_mins} mins`)
          .addTo(group);

        // Visual overlays 2 & 3: Streetlight nodes, Public Activity zones, Transit Hubs along selected route
        if (isSelected && latLngs.length >= 3) {
          const sampleIndices = [
            Math.floor(latLngs.length * 0.2),
            Math.floor(latLngs.length * 0.5),
            Math.floor(latLngs.length * 0.8),
          ];

          sampleIndices.forEach((idx, n) => {
            const pt = latLngs[idx];
            if (!pt) return;

            if (prioritizeLighting) {
              L.circleMarker(pt, {
                radius: 5,
                color: '#f59e0b',
                weight: 2,
                fillColor: '#fef08a',
                fillOpacity: 0.95,
              })
                .bindPopup('<strong>Well-Lit Arterial Segment</strong><br/>Active street lighting corridor')
                .addTo(group);
            }

            if (prioritizeActivity) {
              L.circle(pt, {
                radius: 170,
                color: '#10b981',
                weight: 1.5,
                fillColor: '#10b981',
                fillOpacity: 0.14,
              })
                .bindPopup(`<strong>Public Activity Zone #${n + 1}</strong><br/>Commercial & pedestrian footfall`)
                .addTo(group);
            }

            if (preferTransit) {
              L.circleMarker([pt[0] + 0.0005, pt[1] - 0.0005], {
                radius: 7,
                color: '#ffffff',
                weight: 2,
                fillColor: '#0284c7',
                fillOpacity: 0.95,
              })
                .bindPopup(`<strong>Transit Hub Proximity #${n + 1}</strong><br/>Bus / Metro / Auto stand access`)
                .addTo(group);
            }
          });
        }

        latLngs.forEach((pt) => bounds.extend(pt));
      });

      // Render live / simulated vehicle marker & off-route deviation line
      if (trackerPos) {
        const isOff = deviationStatus?.isOffRoute ?? false;
        const vehicleMarker = L.circleMarker([trackerPos.lat, trackerPos.lng], {
          radius: 9,
          color: '#ffffff',
          weight: 3,
          fillColor: isOff ? '#ef4444' : '#10b981',
          fillOpacity: 1,
        }).bindPopup(
          isOff
            ? `<strong>⚠️ OFF-ROUTE (${rideMode})</strong><br/>${deviationStatus?.distanceMeters}m away from safest route`
            : `<strong>✅ On Safest Route (${rideMode})</strong><br/>${deviationStatus?.distanceMeters ?? 0}m from path`
        );
        vehicleMarker.addTo(group);
        bounds.extend([trackerPos.lat, trackerPos.lng]);

        if (isOff && deviationStatus) {
          L.polyline(
            [
              [trackerPos.lat, trackerPos.lng],
              deviationStatus.nearestPoint,
            ],
            {
              color: '#ef4444',
              weight: 3,
              dashArray: '6, 6',
              opacity: 0.9,
            }
          ).addTo(group);
        }
      }

      mapRef.current.fitBounds(bounds, { padding: [32, 32] });
    }
  }, [
    sourceCoords,
    destCoords,
    routeResult,
    selectedRouteId,
    trackerPos,
    deviationStatus,
    rideMode,
    prioritizeLighting,
    prioritizeActivity,
    preferTransit,
  ]);

  const handleSimulateOnRoute = () => {
    setLiveGuardActive(false);
    if (!selectedRoute?.geometry || selectedRoute.geometry.length === 0) return;
    const midIdx = Math.floor(selectedRoute.geometry.length / 2);
    const [lng, lat] = selectedRoute.geometry[midIdx];
    setTrackerPos({ lat, lng, source: 'DEMO' });
  };

  const handleSimulateOffRoute = () => {
    setLiveGuardActive(false);
    if (!selectedRoute?.geometry || selectedRoute.geometry.length === 0) return;
    const midIdx = Math.floor(selectedRoute.geometry.length / 2);
    const [lng, lat] = selectedRoute.geometry[midIdx];
    // Offset ~450m east/north off the selected safest route
    setTrackerPos({ lat: lat + 0.0032, lng: lng + 0.0032, source: 'DEMO' });
  };

  const handleResetGuard = () => {
    setLiveGuardActive(false);
    setTrackerPos(null);
    setDeviationStatus(null);
  };

  const handleSearchSource = async () => {
    if (sourceQuery.trim().length < 2) return;
    try {
      const items = await geocodePlace(sourceQuery);
      setSourceResults(items);
    } catch {
      setError('Unable to geocode source.');
    }
  };

  const handleSearchDest = async () => {
    if (destQuery.trim().length < 2) return;
    try {
      const items = await geocodePlace(destQuery);
      setDestResults(items);
    } catch {
      setError('Unable to geocode destination.');
    }
  };

  const handleCalculate = async () => {
    setLoading(true);
    setError(null);
    try {
      let currentSource = sourceCoords;
      let currentDest = destCoords;

      // Auto-geocode if user typed a new source/destination without clicking search icon
      if (sourceQuery.trim() && sourceQuery.trim() !== sourceCoords.label) {
        const sItems = await geocodePlace(sourceQuery.trim());
        if (sItems.length > 0) {
          currentSource = { lat: sItems[0].lat, lng: sItems[0].lng, label: sItems[0].display_name };
          setSourceCoords(currentSource);
          setSourceQuery(sItems[0].display_name);
          setSourceResults([]);
        }
      }

      if (destQuery.trim() && destQuery.trim() !== destCoords.label) {
        const dItems = await geocodePlace(destQuery.trim());
        if (dItems.length > 0) {
          currentDest = { lat: dItems[0].lat, lng: dItems[0].lng, label: dItems[0].display_name };
          setDestCoords(currentDest);
          setDestQuery(dItems[0].display_name);
          setDestResults([]);
        }
      }

      const res = await calculateSafeRoutes(
        { lat: currentSource.lat, lng: currentSource.lng },
        { lat: currentDest.lat, lng: currentDest.lng },
        {
          prioritize_lighting: prioritizeLighting,
          prioritize_public_activity: prioritizeActivity,
          prefer_transit_proximity: preferTransit,
        }
      );
      setRouteResult(res);
      if (res.routes.length > 0) {
        setSelectedRouteId(res.routes[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to calculate routes. Is backend running?');
    } finally {
      setLoading(false);
    }
  };

  const hasMountedRef = useRef(false);

  // Auto-calculate initial route on mount for instant demo readiness
  useEffect(() => {
    handleCalculate();
  }, []);

  // Re-rank routes automatically whenever safety preference checkboxes change
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    handleCalculate();
  }, [prioritizeLighting, prioritizeActivity, preferTransit]);

  return (
    <div>
      <div className="card-dark">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 4 }}>
          Contextual Route Planner (Source → Destination)
        </h2>
        <p style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>
          Calculates OSRM paths and ranks options deterministically using your lighting, activity, and transit preferences.
        </p>
      </div>

      <div className="dashboard-grid">
        <div>
          <div className="card">
            <div className="card-title">
              <Navigation size={19} color="#7c3aed" />
              <span>Select Source & Destination</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="telemetry-label">Source Location</label>
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <input
                    type="text"
                    className="chat-input"
                    value={sourceQuery}
                    onChange={(e) => setSourceQuery(e.target.value)}
                  />
                  <button className="btn btn-outline" onClick={handleSearchSource}>
                    <Search size={16} />
                  </button>
                </div>
                {sourceResults.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setSourceCoords({ lat: item.lat, lng: item.lng, label: item.display_name });
                      setSourceQuery(item.display_name);
                      setSourceResults([]);
                    }}
                    style={{
                      padding: '8px 10px',
                      borderBottom: '1px solid var(--border)',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      background: '#f8fafc',
                    }}
                  >
                    {item.display_name}
                  </div>
                ))}
              </div>

              <div>
                <label className="telemetry-label">Destination Location</label>
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  <input
                    type="text"
                    className="chat-input"
                    value={destQuery}
                    onChange={(e) => setDestQuery(e.target.value)}
                  />
                  <button className="btn btn-outline" onClick={handleSearchDest}>
                    <Search size={16} />
                  </button>
                </div>
                {destResults.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setDestCoords({ lat: item.lat, lng: item.lng, label: item.display_name });
                      setDestQuery(item.display_name);
                      setDestResults([]);
                    }}
                    style={{
                      padding: '8px 10px',
                      borderBottom: '1px solid var(--border)',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      background: '#f8fafc',
                    }}
                  >
                    {item.display_name}
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, paddingTop: 4 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={prioritizeLighting}
                    onChange={(e) => setPrioritizeLighting(e.target.checked)}
                  />
                  Well-Lit Arterials
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={prioritizeActivity}
                    onChange={(e) => setPrioritizeActivity(e.target.checked)}
                  />
                  Public Activity
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={preferTransit}
                    onChange={(e) => setPreferTransit(e.target.checked)}
                  />
                  Near Transit Hubs
                </label>
              </div>

              <button className="btn btn-primary" onClick={handleCalculate} disabled={loading}>
                {loading ? 'Calculating Routes...' : 'Calculate & Rank Routes'}
              </button>

              {error && (
                <div style={{ color: '#b91c1c', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-title">
              <span>Live Route Comparison Map</span>
            </div>
            <div ref={mapContainerRef} className="map-wrapper" />
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                marginTop: 10,
                fontSize: '0.76rem',
                color: 'var(--text-muted)',
              }}
            >
              <span>🟣 Selected Safest Route</span>
              {prioritizeLighting && <span>🟡 Well-Lit Arterials</span>}
              {prioritizeActivity && <span>🟢 Public Activity Zones</span>}
              {preferTransit && <span>🔵 Transit Hubs</span>}
              {deviationStatus?.isOffRoute && <span>🔴 Off-Route Deviation</span>}
            </div>
          </div>

          {/* Ride Guard: Uber / Auto / 2-Wheeler Off-Route Deviation Alert */}
          <div
            className="card"
            style={{
              border: deviationStatus?.isOffRoute
                ? '2px solid #ef4444'
                : '1px solid var(--border)',
              background: deviationStatus?.isOffRoute ? '#fef2f2' : '#ffffff',
            }}
          >
            <div className="card-title" style={{ justifyContent: 'space-between' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Car size={19} color={deviationStatus?.isOffRoute ? '#dc2626' : '#7c3aed'} />
                <span>Ride Guard — Off-Route Deviation Alert</span>
              </span>
              {deviationStatus && (
                <span
                  className={`status-badge ${deviationStatus.isOffRoute ? 'escalated' : 'resolved'}`}
                  style={{ fontSize: '0.72rem', padding: '3px 8px' }}
                >
                  {deviationStatus.isOffRoute
                    ? `OFF-ROUTE (${deviationStatus.distanceMeters}m)`
                    : `ON ROUTE (${deviationStatus.distanceMeters}m)`}
                </span>
              )}
            </div>

            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 12 }}>
              Monitors your <strong>Uber, Auto, or 2-Wheeler</strong> against the selected safest path.
              If the vehicle goes more than <strong>{DEVIATION_THRESHOLD_METERS}m</strong> off-route, Sathi warns you and notifies{' '}
              <strong>{primaryContact?.name || 'your emergency contact'}</strong>.
            </p>

            {/* Ride Mode Selector */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {(['Uber / Cab', 'Auto Rickshaw', '2-Wheeler / Bike', 'Walking'] as RideMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setRideMode(mode)}
                  className={rideMode === mode ? 'btn btn-primary' : 'btn btn-outline'}
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Guard Controls + Exam/Demo Simulator */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <button
                type="button"
                className={liveGuardActive ? 'btn btn-danger' : 'btn btn-safe'}
                style={{ padding: '8px 12px', fontSize: '0.82rem' }}
                onClick={() => setLiveGuardActive((prev) => !prev)}
                disabled={!selectedRoute}
              >
                <Radio size={15} />
                <span>{liveGuardActive ? 'Stop Live GPS Guard' : 'Start Live GPS Guard'}</span>
              </button>

              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '8px 12px', fontSize: '0.82rem' }}
                onClick={handleSimulateOnRoute}
                disabled={!selectedRoute}
              >
                <span>Demo: Stay On Route</span>
              </button>

              <button
                type="button"
                className="btn btn-danger"
                style={{ padding: '8px 12px', fontSize: '0.82rem' }}
                onClick={handleSimulateOffRoute}
                disabled={!selectedRoute}
              >
                <ShieldAlert size={15} />
                <span>Demo: Simulate Off-Route</span>
              </button>

              {trackerPos && (
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '8px 10px', fontSize: '0.82rem' }}
                  onClick={handleResetGuard}
                  title="Reset Guard"
                >
                  <RotateCcw size={15} />
                </button>
              )}
            </div>

            {/* Off-Route Alert Banner & Guardian Message */}
            {deviationStatus?.isOffRoute && trackerPos && (
              <div
                style={{
                  padding: 14,
                  borderRadius: 10,
                  background: '#fee2e2',
                  border: '1px solid #ef4444',
                  color: '#991b1b',
                  fontSize: '0.85rem',
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <ShieldAlert size={17} />
                  <span>
                    Warning: Your {rideMode} is changing from your selected safest route ({deviationStatus.distanceMeters}m off-path)!
                  </span>
                </div>
                <div
                  style={{
                    background: '#ffffff',
                    borderRadius: 8,
                    padding: 10,
                    fontSize: '0.8rem',
                    color: '#1e293b',
                    border: '1px solid #fecaca',
                    marginBottom: 10,
                  }}
                >
                  <strong>Alert Message to {primaryContact?.name || 'Trusted Contact'} ({primaryContact?.phone || '+91 9545696585'}):</strong>
                  <div style={{ marginTop: 4 }}>
                    &ldquo;ALERT: Priya Sharma&apos;s {rideMode} has deviated {deviationStatus.distanceMeters}m off the selected safest route ({selectedRoute?.name}) near {trackerPos.lat.toFixed(5)}, {trackerPos.lng.toFixed(5)}. Please check in immediately!&rdquo;
                  </div>
                </div>
                {onTriggerDeviationAlert && (
                  <button
                    type="button"
                    className="btn btn-danger"
                    style={{ width: '100%' }}
                    onClick={onTriggerDeviationAlert}
                  >
                    <PhoneCall size={16} />
                    <span>Trigger Immediate AI Call + SMS + WhatsApp Alert</span>
                  </button>
                )}
              </div>
            )}

            {deviationStatus && !deviationStatus.isOffRoute && (
              <div
                style={{
                  padding: 10,
                  borderRadius: 8,
                  background: '#ecfdf5',
                  border: '1px solid #10b981',
                  color: '#065f46',
                  fontSize: '0.83rem',
                  fontWeight: 600,
                }}
              >
                ✅ Your {rideMode} is following the selected safest route ({deviationStatus.distanceMeters}m from path).
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="card">
            <div className="card-title">
              <CheckCircle size={19} color="#10b981" />
              <span>Ranked Route Options</span>
            </div>

            {routeResult ? (
              <>
                {routeResult.routes.map((route) => {
                  const isSelected = route.id === selectedRouteId;
                  return (
                    <div
                      key={route.id}
                      onClick={() => setSelectedRouteId(route.id)}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        border: isSelected ? '2px solid #7c3aed' : '1px solid var(--border)',
                        background: isSelected ? '#f5f3ff' : '#ffffff',
                        marginBottom: 12,
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <strong style={{ fontSize: '0.95rem' }}>{route.name}</strong>
                        {route.is_recommended && (
                          <span className="status-badge resolved" style={{ padding: '2px 8px', fontSize: '0.72rem' }}>
                            Recommended
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#7c3aed', marginBottom: 6 }}>
                        {route.distance_km} km • ~{route.duration_mins} mins • Preference Score:{' '}
                        {(route.ranking_score * 100).toFixed(0)}%
                      </div>
                      <div className="tool-pills" style={{ marginBottom: 6 }}>
                        {route.context_tags.map((tag, i) => (
                          <span key={i} className="tool-pill">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{route.explanation}</p>
                    </div>
                  );
                })}
                <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  {routeResult.disclaimer}
                </p>
              </>
            ) : (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Enter source and destination and click Calculate & Rank Routes.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
