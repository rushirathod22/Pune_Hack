import React, { useState } from 'react';
import {
  ShieldAlert,
  PhoneCall,
  AlertTriangle,
  Hand,
  Route,
  UserCheck,
  Users,
  CheckCircle2,
  ArrowRight,
  Bot,
  MapPin,
  Building2,
  Lock,
  Sparkles,
} from 'lucide-react';
import type { TrustedContact } from '../types';
import { HeroCityBackground } from '../features/landing/components/HeroCityBackground';

interface SaaSLandingPageProps {
  primaryContact?: TrustedContact;
  loading: boolean;
  error: string | null;
  onLaunchDemo: (
    triggerType: 'SILENT_2_TAP' | 'TRIPLE_TAP_POLICE' | 'SILENT_HAND_GESTURE'
  ) => void;
  onOpenTab: (tab: 'routes' | 'contacts' | 'community') => void;
  onOpenToken: (token: string) => void;
}

export const SaaSLandingPage: React.FC<SaaSLandingPageProps> = ({
  primaryContact,
  loading,
  error,
  onLaunchDemo,
  onOpenTab,
  onOpenToken,
}) => {
  const [tokenInput, setTokenInput] = useState('');

  const handleTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tokenInput.trim()) {
      onOpenToken(tokenInput.trim());
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0b0d21', color: '#f8fafc' }}>
      {/* Sticky Top SaaS Navbar */}
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'rgba(11, 13, 33, 0.88)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: '0 auto',
            padding: '14px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="brand-icon" style={{ width: 40, height: 40 }}>
              <ShieldAlert size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.01em' }}>
                SafeRoute Sathi
              </div>
              <div style={{ fontSize: '0.72rem', color: '#a5b4fc' }}>
                Safer Journeys, Stronger Communities
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              className="btn btn-outline"
              style={{ color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.16)' }}
              onClick={() => onOpenTab('routes')}
            >
              <Route size={15} />
              <span>Route Planner</span>
            </button>
            <button
              className="btn btn-outline"
              style={{ color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.16)' }}
              onClick={() => onOpenTab('contacts')}
            >
              <UserCheck size={15} />
              <span>Emergency Number</span>
            </button>
            <button
              className="btn btn-outline"
              style={{ color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.16)' }}
              onClick={() => onOpenTab('community')}
            >
              <Users size={15} />
              <span>Civic Hub</span>
            </button>
            <button
              className="btn btn-primary"
              onClick={() => onLaunchDemo('SILENT_2_TAP')}
              disabled={loading}
            >
              <span>{loading ? 'Starting...' : 'Launch Live Console'}</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section with Full-Bleed Animated MapLibre Background */}
      <section
        style={{
          position: 'relative',
          minHeight: 680,
          overflow: 'hidden',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <HeroCityBackground />

        <div
          style={{
            position: 'relative',
            zIndex: 10,
            pointerEvents: 'none',
            maxWidth: 1280,
            margin: '0 auto',
            padding: '64px 24px 72px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: 36,
            alignItems: 'center',
          }}
        >
          <div style={{ pointerEvents: 'auto' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 999,
              background: 'rgba(124, 58, 237, 0.18)',
              border: '1px solid rgba(168, 85, 247, 0.4)',
              color: '#ddd6fe',
              fontSize: '0.8rem',
              fontWeight: 600,
              marginBottom: 18,
            }}
          >
            <Sparkles size={14} />
            <span>AI-Powered Journey Companion &amp; Civic Safety Platform</span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(2rem, 4vw, 3.1rem)',
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              marginBottom: 18,
            }}
          >
            Every Journey Protected.{' '}
            <span
              style={{
                background: 'linear-gradient(90deg, #a855f7, #38bdf8)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Even When You Can&apos;t Speak.
            </span>
          </h1>

          <p style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.65, marginBottom: 26 }}>
            SafeRoute Sathi combines preference-ranked OpenStreetMap routing, discreet shake &amp;
            2-tap/3-tap silent triggers, live GPS sharing, and a tool-scoped AI calling agent that
            speaks to your emergency contacts and analyzes camera context on your behalf.
          </p>

          {error && (
            <div
              style={{
                padding: 12,
                background: 'rgba(239, 68, 68, 0.18)',
                border: '1px solid #ef4444',
                color: '#fecaca',
                borderRadius: 10,
                marginBottom: 18,
                fontSize: '0.9rem',
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
            <button
              className="btn btn-primary"
              style={{ padding: '14px 22px', fontSize: '0.95rem' }}
              onClick={() => onLaunchDemo('SILENT_2_TAP')}
              disabled={loading}
            >
              <PhoneCall size={18} />
              <span>2-Tap Silent Alert (AI Call + Vision)</span>
            </button>

            <button
              className="btn btn-danger"
              style={{ padding: '14px 22px', fontSize: '0.95rem' }}
              onClick={() => onLaunchDemo('TRIPLE_TAP_POLICE')}
              disabled={loading}
            >
              <AlertTriangle size={18} />
              <span>3-Tap Police &amp; WhatsApp</span>
            </button>

            <button
              className="btn btn-outline"
              style={{
                padding: '14px 20px',
                fontSize: '0.95rem',
                color: '#e2e8f0',
                borderColor: 'rgba(255,255,255,0.2)',
              }}
              onClick={() => onOpenTab('routes')}
            >
              <Route size={18} />
              <span>Plan Safe Route</span>
            </button>
          </div>

          {/* Token Lookup Bar */}
          <form onSubmit={handleTokenSubmit} style={{ display: 'flex', gap: 8, maxWidth: 480 }}>
            <input
              type="text"
              className="chat-input"
              style={{
                background: 'rgba(255,255,255,0.06)',
                borderColor: 'rgba(255,255,255,0.16)',
                color: '#ffffff',
              }}
              placeholder="Have a trusted-contact sharing token? Paste here..."
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
            />
            <button type="submit" className="btn btn-safe">
              Open Link
            </button>
          </form>
        </div>

        {/* Right Live Control Card */}
        <div
          style={{
            pointerEvents: 'auto',
            background: 'linear-gradient(160deg, rgba(19, 22, 51, 0.92) 0%, rgba(27, 30, 66, 0.92) 100%)',
            backdropFilter: 'blur(12px)',
            borderRadius: 20,
            border: '1px solid rgba(168, 85, 247, 0.35)',
            padding: 26,
            boxShadow: '0 24px 48px rgba(0, 0, 0, 0.45)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 18,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Live Ecosystem Readiness</div>
            <span className="status-badge resolved" style={{ fontSize: '0.78rem' }}>
              <CheckCircle2 size={14} />
              <span>System Active</span>
            </span>
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            <div
              onClick={() => onOpenTab('contacts')}
              style={{
                padding: 14,
                borderRadius: 12,
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.09)',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', color: '#a5b4fc', fontWeight: 600 }}>
                  PRIMARY EMERGENCY CALL NUMBER
                </div>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: 2 }}>
                  {primaryContact?.name || 'Primary Emergency Contact'} •{' '}
                  {primaryContact?.phone || '+91 9545696585'}
                </div>
              </div>
              <span style={{ color: '#a855f7', fontSize: '0.82rem', fontWeight: 600 }}>Edit →</span>
            </div>

            <div
              onClick={() => onLaunchDemo('SILENT_HAND_GESTURE')}
              style={{
                padding: 14,
                borderRadius: 12,
                background: 'rgba(124, 58, 237, 0.14)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Hand size={20} color="#c084fc" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                    Silent 1-Finger Camera Signal
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                    Gemini Vision analyzes live frames &amp; Sathi speaks for you
                  </div>
                </div>
              </div>
              <ArrowRight size={16} color="#c084fc" />
            </div>

            <div
              onClick={() => onOpenTab('routes')}
              style={{
                padding: 14,
                borderRadius: 12,
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.09)',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <MapPin size={20} color="#34d399" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                    Source → Destination Route Predictor
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                    Live OSRM polylines ranked by lighting &amp; public activity
                  </div>
                </div>
              </div>
              <ArrowRight size={16} color="#34d399" />
            </div>

            <div
              onClick={() => onOpenTab('community')}
              style={{
                padding: 14,
                borderRadius: 12,
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.09)',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Building2 size={20} color="#fbbf24" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                    Community Reports &amp; Civic Hub
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                    Anonymized hazard heatmaps &amp; institutional resolution metrics
                  </div>
                </div>
              </div>
              <ArrowRight size={16} color="#fbbf24" />
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* 6 Interactive Capabilities Grid */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px 48px' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8 }}>
            Complete Journey Safety Ecosystem
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.98rem' }}>
            Every module below is live and interactive — click any card to launch it directly.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 20,
          }}
        >
          {[
            {
              icon: <Route size={22} color="#a855f7" />,
              title: 'Contextual Route Intelligence',
              desc: 'Deterministic OSRM route ranking weighted by lighting, commercial activity, and transit hubs.',
              action: 'Open Route Planner',
              onClick: () => onOpenTab('routes'),
            },
            {
              icon: <Bot size={22} color="#38bdf8" />,
              title: 'Tool-Scoped AI Calling Agent',
              desc: 'Sathi calls your emergency contact via Twilio & browser voice, speaking live GPS on your behalf.',
              action: 'Launch 2-Tap AI Call',
              onClick: () => onLaunchDemo('SILENT_2_TAP'),
            },
            {
              icon: <Building2 size={22} color="#ef4444" />,
              title: '3-Tap Police & WhatsApp Escalation',
              desc: 'Instantly escalates, queries nearest Overpass police/hospitals, and opens WhatsApp live share.',
              action: 'Trigger 3-Tap Demo',
              onClick: () => onLaunchDemo('TRIPLE_TAP_POLICE'),
            },
            {
              icon: <Lock size={22} color="#10b981" />,
              title: 'SHA-256 Tokenized Sharing',
              desc: 'Cryptographically random, time-limited, revocable links—never exposing user GPS publicly.',
              action: 'Edit Emergency Contact',
              onClick: () => onOpenTab('contacts'),
            },
          ].map((item, idx) => (
            <div
              key={idx}
              onClick={item.onClick}
              style={{
                background: '#131633',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 16,
                padding: 24,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <div>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: 'rgba(255,255,255,0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 14,
                  }}
                >
                  {item.icon}
                </div>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
                <p style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.55 }}>{item.desc}</p>
              </div>
              <div style={{ color: '#c084fc', fontSize: '0.85rem', fontWeight: 600 }}>
                {item.action} →
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Institutional SaaS & Sustainability Model */}
      <section
        style={{
          maxWidth: 1280,
          margin: '0 auto',
          padding: '24px 24px 64px',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #131633 0%, #1e1b4b 100%)',
            borderRadius: 20,
            border: '1px solid rgba(168, 85, 247, 0.25)',
            padding: 32,
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: 6 }}>
              Sustainability Model: Free for Individuals, SaaS for Institutions
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '0.92rem' }}>
              Core personal safety remains free forever. Campuses, employers, and civic bodies subscribe for anonymized infrastructure analytics.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 20,
            }}
          >
            <div
              style={{
                background: 'rgba(255,255,255,0.04)',
                borderRadius: 14,
                padding: 22,
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div style={{ color: '#34d399', fontWeight: 700, fontSize: '0.82rem' }}>INDIVIDUAL</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '6px 0 12px' }}>₹0 / Free</div>
              <p style={{ fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                • Contextual route planning<br />
                • Shake, 2-Tap &amp; 3-Tap discreet triggers<br />
                • Trusted-contact web dashboard &amp; WebRTC<br />
                • Community hazard reporting
              </p>
            </div>

            <div
              style={{
                background: 'rgba(124, 58, 237, 0.16)',
                borderRadius: 14,
                padding: 22,
                border: '1px solid rgba(168, 85, 247, 0.5)',
              }}
            >
              <div style={{ color: '#c084fc', fontWeight: 700, fontSize: '0.82rem' }}>
                CAMPUS &amp; WORKPLACE SAAS
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '6px 0 12px' }}>
                Institutional Tier
              </div>
              <p style={{ fontSize: '0.86rem', color: '#e2e8f0', lineHeight: 1.6, marginBottom: 14 }}>
                • Anonymized repeat-hazard analytics<br />
                • Streetlight &amp; footpath resolution tracking<br />
                • Zero user PII exposed to administrators
              </p>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => onOpenTab('community')}>
                Open Live Civic Dashboard
              </button>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.04)',
                borderRadius: 14,
                padding: 22,
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div style={{ color: '#38bdf8', fontWeight: 700, fontSize: '0.82rem' }}>
                CIVIC &amp; TRANSIT PARTNERS
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '6px 0 12px' }}>
                City API
              </div>
              <p style={{ fontSize: '0.86rem', color: '#cbd5e1', lineHeight: 1.6 }}>
                • Verified incident resolution SLAs<br />
                • OpenStreetMap &amp; Overpass facility sync<br />
                • Low-bandwidth &amp; multilingual support
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
