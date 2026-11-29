import React, { useEffect, useState, useCallback } from 'react';
import {
  ShieldAlert,
  MapPin,
  Clock,
  Navigation,
  PhoneCall,
  Video,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Bot,
  Building2,
  Users,
  LayoutDashboard,
  MessageCircle,
  Hand,
  Route,
  UserCheck,
} from 'lucide-react';
import type { SharedEmergencyData, NearbyHelpResponse, TrustedContact } from './types';
import {
  fetchSharedEmergency,
  escalateEmergencyViaToken,
  fetchNearbyHelp,
  createDemoEmergency,
  fetchContacts,
  pushLiveLocation,
} from './api';
import { EmergencyMap } from './components/EmergencyMap';
import { AIAgentChat } from './components/AIAgentChat';
import { WebRTCModal } from './components/WebRTCModal';
import { CommunityCivicHub } from './components/CommunityCivicHub';
import { RoutePlanner } from './components/RoutePlanner';
import { EmergencyContactSettings } from './components/EmergencyContactSettings';
import { AICallAndVisionPanel } from './components/AICallAndVisionPanel';

type ActiveTab = 'dashboard' | 'routes' | 'ai' | 'contacts' | 'nearby' | 'community';

function getTokenFromUrl(): string | null {
  const path = window.location.pathname;
  if (path.startsWith('/emergency/')) {
    return path.replace('/emergency/', '').replace(/\/$/, '') || null;
  }
  const params = new URLSearchParams(window.location.search);
  return params.get('token');
}

export function App() {
  const [token, setToken] = useState<string | null>(getTokenFromUrl);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [nearbyFilter, setNearbyFilter] = useState<'all' | 'police' | 'hospital'>('all');
  const [data, setData] = useState<SharedEmergencyData | null>(null);
  const [helpData, setHelpData] = useState<NearbyHelpResponse | null>(null);
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualTokenInput, setManualTokenInput] = useState('');
  const [showWebRTC, setShowWebRTC] = useState(false);
  const [escalating, setEscalating] = useState(false);
  const [liveGpsActive, setLiveGpsActive] = useState(false);
  const [gpsStatusMsg, setGpsStatusMsg] = useState('');

  const loadData = useCallback(async (activeToken: string) => {
    try {
      const emgData = await fetchSharedEmergency(activeToken);
      setData(emgData);
      setError(null);
      if (emgData.latest_location) {
        const help = await fetchNearbyHelp(
          emgData.latest_location.latitude,
          emgData.latest_location.longitude
        );
        setHelpData(help);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to verify sharing session.');
    }
  }, []);

  useEffect(() => {
    fetchContacts().then(setContacts).catch(() => {});
  }, []);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    loadData(token).finally(() => setLoading(false));

    const interval = setInterval(() => {
      loadData(token);
    }, 10000);

    return () => clearInterval(interval);
  }, [token, loadData]);

  useEffect(() => {
    if (!token || !liveGpsActive || !('geolocation' in navigator)) return;

    setGpsStatusMsg('Streaming live GPS...');
    const watchId = navigator.geolocation.watchPosition(
      async (pos) => {
        try {
          await pushLiveLocation(
            token,
            pos.coords.latitude,
            pos.coords.longitude,
            pos.coords.accuracy || 10
          );
          setGpsStatusMsg(`Live GPS synced (±${Math.round(pos.coords.accuracy || 10)}m)`);
          await loadData(token);
        } catch {
          setGpsStatusMsg('Failed to sync GPS update');
        }
      },
      (err) => {
        setGpsStatusMsg(`GPS permission/error: ${err.message}`);
        setLiveGpsActive(false);
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [token, liveGpsActive, loadData]);

  const getBrowserLocationOnce = (): Promise<{
    latitude: number;
    longitude: number;
    accuracy_meters: number;
  } | undefined> => {
    return new Promise((resolve) => {
      if (!('geolocation' in navigator)) {
        resolve(undefined);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy_meters: pos.coords.accuracy || 15,
          }),
        () => resolve(undefined),
        { enableHighAccuracy: true, maximumAge: 0, timeout: 6000 }
      );
    });
  };

  const handleStartDemo = async (
    triggerType: 'SILENT_2_TAP' | 'TRIPLE_TAP_POLICE' | 'SILENT_HAND_GESTURE' | 'GESTURE_SHAKE'
  ) => {
    setLoading(true);
    setError(null);
    try {
      const realCoords = await getBrowserLocationOnce();
      const demoToken = await createDemoEmergency(triggerType, realCoords);
      window.history.pushState({}, '', `/emergency/${demoToken}`);
      setToken(demoToken);
      if (realCoords) {
        setLiveGpsActive(true);
      }
      setActiveTab(triggerType === 'SILENT_2_TAP' || triggerType === 'SILENT_HAND_GESTURE' ? 'ai' : 'dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEscalate = async () => {
    if (!token || !data) return;
    const confirmed = window.confirm(
      `Confirm Escalation: This will mark ${data.user_name}'s emergency as ESCALATED and alert secondary contacts.`
    );
    if (!confirmed) return;

    setEscalating(true);
    try {
      await escalateEmergencyViaToken(token, 'Escalated by trusted contact via web dashboard');
      await loadData(token);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setEscalating(false);
    }
  };

  const primaryContact = contacts[0];
  const getWhatsAppShareUrl = () => {
    if (!data) return '#';
    const lat = data.latest_location?.latitude;
    const lng = data.latest_location?.longitude;
    const acc = data.latest_location?.accuracy_meters
      ? `±${Math.round(data.latest_location.accuracy_meters)}m`
      : 'unknown accuracy';
    const rawDigits = (primaryContact?.phone || '919545696585').replace(/[^0-9]/g, '');
    const waNumber = rawDigits.length === 10 ? `91${rawDigits}` : rawDigits;
    const mapLine =
      lat !== undefined && lng !== undefined
        ? `Google Maps Pin: https://maps.google.com/?q=${lat},${lng} (${acc})`
        : 'GPS Pending';
    const addrLine = data.reverse_address ? `Address: ${data.reverse_address}` : '';
    const msg = [
      `🚨 *EMERGENCY ALERT — SafeRoute Sathi*`,
      `Person: ${data.user_name}`,
      `Trigger: ${data.trigger_type.replace(/_/g, ' ')}`,
      addrLine,
      mapLine,
      `Live Dashboard: ${window.location.href}`,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`;
  };

  const isStandaloneTab = activeTab === 'routes' || activeTab === 'contacts' || activeTab === 'community';

  // Landing / Demo Launcher View if no token is provided and not on a standalone tab
  if (!token && !isStandaloneTab) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #0b0d21 0%, #1e1b4b 100%)', padding: '40px 16px' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <div className="card" style={{ padding: 36, borderRadius: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
              <div className="brand-icon" style={{ width: 52, height: 52 }}>
                <ShieldAlert size={28} />
              </div>
              <div>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  SafeRoute Sathi
                </h1>
                <p style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
                  Safer Journeys, Stronger Communities
                </p>
              </div>
            </div>

            <p style={{ color: 'var(--text-muted)', marginBottom: 20, fontSize: '0.94rem' }}>
              Plan a contextual route (Source → Destination), save your emergency call number, or launch a live emergency trigger demo:
            </p>

            {error && (
              <div style={{ padding: 12, background: '#fee2e2', color: '#b91c1c', borderRadius: 10, marginBottom: 16 }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginBottom: 22 }}>
              <input
                type="text"
                className="chat-input"
                placeholder="Paste emergency sharing token..."
                value={manualTokenInput}
                onChange={(e) => setManualTokenInput(e.target.value)}
              />
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (manualTokenInput.trim()) {
                    window.history.pushState({}, '', `/emergency/${manualTokenInput.trim()}`);
                    setToken(manualTokenInput.trim());
                  }
                }}
              >
                Open Link
              </button>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 18, display: 'grid', gap: 10 }}>
              <button
                className="btn btn-primary"
                style={{ width: '100%', padding: 14 }}
                onClick={() => handleStartDemo('SILENT_2_TAP')}
                disabled={loading}
              >
                <PhoneCall size={18} />
                <span>2-Tap Silent Alert (AI Calls {primaryContact?.phone || '+91 9545696585'} + Camera Vision)</span>
              </button>

              <button
                className="btn btn-danger"
                style={{ width: '100%', padding: 14 }}
                onClick={() => handleStartDemo('TRIPLE_TAP_POLICE')}
                disabled={loading}
              >
                <AlertTriangle size={18} />
                <span>3-Tap Emergency (Nearest Police/Hospital + WhatsApp Share)</span>
              </button>

              <button
                className="btn btn-outline"
                style={{ width: '100%', padding: 12, borderColor: '#7c3aed', color: '#7c3aed' }}
                onClick={() => handleStartDemo('SILENT_HAND_GESTURE')}
                disabled={loading}
              >
                <Hand size={18} />
                <span>Silent Camera Hand-Gesture Demo (1-Finger + Gemini Vision)</span>
              </button>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 6 }}>
                <button
                  className="btn btn-outline"
                  style={{ padding: 12 }}
                  onClick={() => setActiveTab('routes')}
                >
                  <Route size={17} />
                  <span>Route Planner (Source → Dest)</span>
                </button>

                <button
                  className="btn btn-outline"
                  style={{ padding: 12 }}
                  onClick={() => setActiveTab('contacts')}
                >
                  <UserCheck size={17} />
                  <span>Save Emergency Number</span>
                </button>
              </div>

              <button
                className="btn btn-outline"
                style={{ width: '100%', padding: 12 }}
                onClick={() => setActiveTab('community')}
              >
                <Users size={18} />
                <span>Community Reports & Civic Analytics Hub</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading && !data && !isStandaloneTab) {
    return (
      <div className="app-container" style={{ textAlign: 'center', marginTop: 80 }}>
        <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>
          Verifying secure sharing token and loading live telemetry...
        </p>
      </div>
    );
  }

  if (error && !data && !isStandaloneTab) {
    return (
      <div className="app-container" style={{ maxWidth: 540, marginTop: 60 }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <AlertTriangle size={40} color="#ef4444" style={{ margin: '0 auto 12px' }} />
          <h2>Access Denied or Link Expired</h2>
          <p style={{ color: 'var(--text-muted)', margin: '10px 0 20px' }}>{error}</p>
          <button
            className="btn btn-outline"
            onClick={() => {
              window.history.pushState({}, '', '/');
              setToken(null);
              setError(null);
            }}
          >
            Return to Portal
          </button>
        </div>
      </div>
    );
  }

  const isSilentMode =
    data?.trigger_type === 'SILENT_2_TAP' || data?.trigger_type === 'SILENT_HAND_GESTURE';

  const statusBadgeClass = data?.is_resolved
    ? 'resolved'
    : data?.is_escalated
    ? 'escalated'
    : 'emergency';

  return (
    <div className="shell-layout">
      {/* Left Cosmic Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <ShieldAlert size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>SafeRoute Sathi</div>
            <div style={{ fontSize: '0.72rem', color: '#a5b4fc' }}>Safer Journeys Portal</div>
          </div>
        </div>

        <button
          className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
          disabled={!data}
        >
          <LayoutDashboard size={18} />
          <span>Emergency Dashboard</span>
        </button>

        <button
          className={`nav-item ${activeTab === 'ai' ? 'active' : ''}`}
          onClick={() => setActiveTab('ai')}
          disabled={!data}
        >
          <Bot size={18} />
          <span>AI Call & Camera Vision</span>
        </button>

        <button
          className={`nav-item ${activeTab === 'routes' ? 'active' : ''}`}
          onClick={() => setActiveTab('routes')}
        >
          <Route size={18} />
          <span>Route Planner (Source → Dest)</span>
        </button>

        <button
          className={`nav-item ${activeTab === 'contacts' ? 'active' : ''}`}
          onClick={() => setActiveTab('contacts')}
        >
          <UserCheck size={18} />
          <span>Save Emergency Number</span>
        </button>

        <button
          className={`nav-item ${activeTab === 'nearby' ? 'active' : ''}`}
          onClick={() => setActiveTab('nearby')}
          disabled={!data}
        >
          <Building2 size={18} />
          <span>Nearby Assistance</span>
        </button>

        <button
          className={`nav-item ${activeTab === 'community' ? 'active' : ''}`}
          onClick={() => setActiveTab('community')}
        >
          <Users size={18} />
          <span>Community & Civic Hub</span>
        </button>

        <div style={{ marginTop: 'auto', paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <button
            className="nav-item"
            onClick={() => {
              window.history.pushState({}, '', '/');
              setToken(null);
              setData(null);
              setActiveTab('dashboard');
            }}
          >
            <span>← Home / Demo Launcher</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {activeTab === 'routes' ? (
          <RoutePlanner />
        ) : activeTab === 'contacts' ? (
          <EmergencyContactSettings onContactsUpdated={setContacts} />
        ) : activeTab === 'community' ? (
          <CommunityCivicHub />
        ) : (
          data && (
            <>
              <header className="top-header">
                <div>
                  <div className="brand-title">Emergency Status — {data.user_name}</div>
                  <div className="brand-subtitle">
                    Trigger: {data.trigger_type.replace(/_/g, ' ')} • Target Contact: {primaryContact?.phone || '+91 9545696585'}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span className={`status-badge ${statusBadgeClass}`}>
                    {data.is_resolved ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                    <span>{data.status}</span>
                  </span>

                  <button
                    className={`btn ${liveGpsActive ? 'btn-safe' : 'btn-outline'}`}
                    onClick={() => setLiveGpsActive(!liveGpsActive)}
                    title={gpsStatusMsg || 'Toggle Real-Time Browser GPS'}
                  >
                    <MapPin size={16} />
                    <span>{liveGpsActive ? 'Live GPS: ON' : 'Share Live GPS'}</span>
                  </button>

                  <a
                    href={getWhatsAppShareUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-safe"
                    style={{ textDecoration: 'none' }}
                  >
                    <MessageCircle size={16} />
                    <span>WhatsApp {primaryContact?.phone || '9545696585'}</span>
                  </a>

                  <button className="btn btn-primary" onClick={() => setShowWebRTC(true)}>
                    <Video size={16} />
                    <span>Connect Live (WebRTC)</span>
                  </button>

                  {!data.is_resolved && !data.is_escalated && (
                    <button className="btn btn-danger" onClick={handleEscalate} disabled={escalating}>
                      <AlertTriangle size={16} />
                      <span>{escalating ? 'Escalating...' : 'Escalate'}</span>
                    </button>
                  )}

                  <button className="btn btn-outline" onClick={() => token && loadData(token)} title="Refresh">
                    <RefreshCw size={16} />
                  </button>
                </div>
              </header>

              {isSilentMode && (
                <div className="silent-banner">
                  <Hand size={20} />
                  <div>
                    <strong>Silent Discreet Mode Active:</strong> {data.user_name} cannot speak safely right now.{' '}
                    <strong>Sathi AI</strong> is calling & speaking to {primaryContact?.name || 'Parent'} ({primaryContact?.phone || '+91 9545696585'}) on their behalf.
                  </div>
                </div>
              )}

              <div className="simulation-banner">
                <PhoneCall size={18} />
                <span>
                  <strong>Telephony Notice (India +91 Policy):</strong> Automated outbound PSTN calls are shown in{' '}
                  <em>simulation mode</em>. Use the <strong>AI Call & Camera Vision</strong> tab to hear Sathi AI speak the call script and analyze live camera frames with Gemini.
                </span>
              </div>

              {activeTab === 'dashboard' && (
                <div className="dashboard-grid">
                  <div>
                    <div className="card">
                      <div className="card-title">
                        <MapPin size={20} color="#ef4444" />
                        <span>Live Location & Nearby Help Pins</span>
                      </div>

                      <EmergencyMap
                        location={data.latest_location}
                        userName={data.user_name}
                        policeStations={helpData?.police_stations ?? []}
                        hospitals={helpData?.hospitals ?? []}
                      />

                      <div className="telemetry-grid">
                        <div className="telemetry-item">
                          <div className="telemetry-label">Address</div>
                          <div className="telemetry-value" style={{ fontSize: '0.86rem' }}>
                            {data.reverse_address || 'Awaiting reverse geocode...'}
                          </div>
                        </div>
                        <div className="telemetry-item">
                          <div className="telemetry-label">GPS Accuracy</div>
                          <div className="telemetry-value">
                            {data.latest_location ? `±${data.latest_location.accuracy_meters.toFixed(1)}m` : 'Pending'}
                          </div>
                        </div>
                        <div className="telemetry-item">
                          <div className="telemetry-label">Updated</div>
                          <div className="telemetry-value" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={14} />
                            <span>{new Date(data.started_at).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      </div>

                      {data.journey && (
                        <div
                          style={{
                            marginTop: 14,
                            padding: 12,
                            background: 'var(--primary-soft)',
                            borderRadius: 10,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <Navigation size={18} color="#7c3aed" />
                          <div style={{ fontSize: '0.88rem' }}>
                            <strong>Journey Details:</strong> {data.journey.origin_label || 'Origin'} →{' '}
                            {data.journey.destination_label} ({data.journey.distance_km ?? '?'} km)
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <AIAgentChat
                      emergencyId={data.emergency_id}
                      token={token!}
                      userName={data.user_name}
                      onEscalated={() => token && loadData(token)}
                    />

                    <div className="card">
                      <div className="card-title">
                        <Clock size={20} color="#475569" />
                        <span>Live Updates & Contact Attempts</span>
                      </div>
                      {data.contacts_notified.map((attempt) => (
                        <div
                          key={attempt.id}
                          style={{
                            padding: 10,
                            borderLeft: '3px solid var(--primary)',
                            background: 'var(--bg-neutral)',
                            borderRadius: '0 8px 8px 0',
                            marginBottom: 8,
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700 }}>
                            <span>{attempt.attempt_type.replace(/_/g, ' ')}</span>
                            <span style={{ color: 'var(--primary)' }}>{attempt.status}</span>
                          </div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 3 }}>
                            {attempt.details}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'ai' && (
                <div className="dashboard-grid">
                  <div>
                    <AICallAndVisionPanel
                      emergencyId={data.emergency_id}
                      token={token!}
                      userName={data.user_name}
                      address={data.reverse_address}
                      lat={data.latest_location?.latitude}
                      lng={data.latest_location?.longitude}
                      primaryContact={primaryContact}
                    />
                  </div>
                  <div>
                    <AIAgentChat
                      emergencyId={data.emergency_id}
                      token={token!}
                      userName={data.user_name}
                      onEscalated={() => token && loadData(token)}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'nearby' && (
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                    <div className="card-title" style={{ marginBottom: 0 }}>
                      <Building2 size={20} color="#7c3aed" />
                      <span>Nearby Assistance (Police & Hospitals)</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className={`btn ${nearbyFilter === 'all' ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setNearbyFilter('all')}
                      >
                        All
                      </button>
                      <button
                        className={`btn ${nearbyFilter === 'police' ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setNearbyFilter('police')}
                      >
                        Police
                      </button>
                      <button
                        className={`btn ${nearbyFilter === 'hospital' ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => setNearbyFilter('hospital')}
                      >
                        Hospitals
                      </button>
                    </div>
                  </div>

                  {helpData ? (
                    <>
                      {(nearbyFilter === 'all' || nearbyFilter === 'police') &&
                        helpData.police_stations.map((p) => (
                          <div key={p.id} className="facility-item">
                            <div>
                              <div style={{ fontWeight: 600 }}>{p.name}</div>
                              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                Police Station • {p.distance_meters}m away • Phone: {p.phone || '112'}
                              </div>
                            </div>
                            <a
                              href={`https://www.openstreetmap.org/directions?to=${p.latitude},${p.longitude}`}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-primary"
                              style={{ textDecoration: 'none' }}
                            >
                              <span>Directions</span>
                              <ExternalLink size={14} />
                            </a>
                          </div>
                        ))}

                      {(nearbyFilter === 'all' || nearbyFilter === 'hospital') &&
                        helpData.hospitals.map((h) => (
                          <div key={h.id} className="facility-item">
                            <div>
                              <div style={{ fontWeight: 600 }}>{h.name}</div>
                              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                Hospital • {h.distance_meters}m away • Phone: {h.phone || '108'}
                              </div>
                            </div>
                            <a
                              href={`https://www.openstreetmap.org/directions?to=${h.latitude},${h.longitude}`}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-safe"
                              style={{ textDecoration: 'none' }}
                            >
                              <span>Directions</span>
                              <ExternalLink size={14} />
                            </a>
                          </div>
                        ))}
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 12 }}>
                        {helpData.disclaimer}
                      </p>
                    </>
                  ) : (
                    <p style={{ color: 'var(--text-muted)' }}>Location coordinates required to search nearby assistance.</p>
                  )}
                </div>
              )}
            </>
          )
        )}
      </main>

      {showWebRTC && data && (
        <WebRTCModal
          emergencyId={data.emergency_id}
          userName={data.user_name}
          onClose={() => setShowWebRTC(false)}
        />
      )}
    </div>
  );
}

export default App;
