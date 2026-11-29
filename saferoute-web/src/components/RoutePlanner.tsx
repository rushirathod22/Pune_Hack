import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Navigation, Search, CheckCircle, AlertCircle } from 'lucide-react';
import { geocodePlace, calculateSafeRoutes } from '../api';
import type { GeocodeItem, RouteCalculateResponse, RouteOption } from '../types';

export const RoutePlanner: React.FC = () => {
  const [sourceQuery, setSourceQuery] = useState('MG Road Metro, Bengaluru');
  const [destQuery, setDestQuery] = useState('Koramangala, Bengaluru');
  const [sourceCoords, setSourceCoords] = useState<{ lat: number; lng: number; label: string }>({
    lat: 12.9756,
    lng: 77.6066,
    label: 'MG Road Metro, Bengaluru',
  });
  const [destCoords, setDestCoords] = useState<{ lat: number; lng: number; label: string }>({
    lat: 12.9352,
    lng: 77.6245,
    label: 'Koramangala, Bengaluru',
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

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current).setView([12.955, 77.615], 13);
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

        L.polyline(latLngs, {
          color: isSelected ? '#7c3aed' : '#94a3b8',
          weight: isSelected ? 6 : 4,
          opacity: isSelected ? 0.95 : 0.6,
          dashArray: isSelected ? undefined : '6, 8',
        })
          .bindPopup(`<strong>${route.name}</strong><br/>${route.distance_km} km • ${route.duration_mins} mins`)
          .addTo(group);

        latLngs.forEach((pt) => bounds.extend(pt));
      });

      mapRef.current.fitBounds(bounds, { padding: [32, 32] });
    }
  }, [sourceCoords, destCoords, routeResult, selectedRouteId]);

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

  // Auto-calculate initial route on mount for instant demo readiness
  useEffect(() => {
    handleCalculate();
  }, []);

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
