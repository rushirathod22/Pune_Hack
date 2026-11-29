import React, { useState } from 'react';
import {
  ShieldAlert,
  PhoneCall,
  AlertTriangle,
  Route,
  UserCheck,
  Users,
  ArrowRight,
  Bot,
  Building2,
  Lock,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import type { TrustedContact } from '../types';
import { HeroRealCity } from '../features/landing/components/HeroRealCity';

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
  primaryContact: _primaryContact,
  loading,
  error,
  onLaunchDemo,
  onOpenTab,
  onOpenToken,
}) => {
  const [tokenInput, setTokenInput] = useState('');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem('sathi_theme') === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const isLight = theme === 'light';

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('sathi_theme', next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tokenInput.trim()) {
      onOpenToken(tokenInput.trim());
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: isLight ? '#f8fafc' : '#0b0d21',
        color: isLight ? '#0f172a' : '#f8fafc',
        transition: 'background 0.25s ease, color 0.25s ease',
      }}
    >
      {/* Sticky Top SaaS Navbar */}
      <nav
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: isLight ? 'rgba(248, 250, 252, 0.9)' : 'rgba(11, 13, 33, 0.88)',
          backdropFilter: 'blur(12px)',
          borderBottom: isLight ? '1px solid rgba(15, 23, 42, 0.08)' : '1px solid rgba(255, 255, 255, 0.08)',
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
              <div style={{ fontSize: '0.72rem', color: isLight ? '#6366f1' : '#a5b4fc' }}>
                Safer Journeys, Stronger Communities
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={toggleTheme}
              className="btn btn-outline"
              style={{
                color: isLight ? '#0f172a' : '#e2e8f0',
                borderColor: isLight ? 'rgba(15,23,42,0.16)' : 'rgba(255,255,255,0.16)',
                background: isLight ? 'rgba(15,23,42,0.04)' : 'transparent',
              }}
              title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {isLight ? <Moon size={15} /> : <Sun size={15} />}
              <span>{isLight ? 'Dark' : 'Light'}</span>
            </button>
            <button
              className="btn btn-outline"
              style={{
                color: isLight ? '#0f172a' : '#e2e8f0',
                borderColor: isLight ? 'rgba(15,23,42,0.16)' : 'rgba(255,255,255,0.16)',
              }}
              onClick={() => onOpenTab('routes')}
            >
              <Route size={15} />
              <span>Route Planner</span>
            </button>
            <button
              className="btn btn-outline"
              style={{
                color: isLight ? '#0f172a' : '#e2e8f0',
                borderColor: isLight ? 'rgba(15,23,42,0.16)' : 'rgba(255,255,255,0.16)',
              }}
              onClick={() => onOpenTab('contacts')}
            >
              <UserCheck size={15} />
              <span>Emergency Number</span>
            </button>
            <button
              className="btn btn-outline"
              style={{
                color: isLight ? '#0f172a' : '#e2e8f0',
                borderColor: isLight ? 'rgba(15,23,42,0.16)' : 'rgba(255,255,255,0.16)',
              }}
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

      {/* Hero Section with Full-Bleed Animated 3D City Background */}
      <section
        style={{
          position: 'relative',
          minHeight: 680,
          overflow: 'hidden',
          borderBottom: isLight ? '1px solid rgba(15, 23, 42, 0.08)' : '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <HeroRealCity theme={theme} />

        <div
          style={{
            position: 'relative',
            zIndex: 10,
            pointerEvents: 'none',
            maxWidth: 1280,
            margin: '0 auto',
            padding: '64px 24px 72px',
          }}
        >
          <div style={{ pointerEvents: 'auto', maxWidth: 600 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 999,
              background: isLight ? 'rgba(124, 58, 237, 0.1)' : 'rgba(124, 58, 237, 0.18)',
              border: isLight ? '1px solid rgba(124, 58, 237, 0.3)' : '1px solid rgba(168, 85, 247, 0.4)',
              color: isLight ? '#6d28d9' : '#ddd6fe',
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

          <p style={{ color: isLight ? '#334155' : '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.65, marginBottom: 26 }}>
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
                color: isLight ? '#0f172a' : '#e2e8f0',
                borderColor: isLight ? 'rgba(15,23,42,0.22)' : 'rgba(255,255,255,0.2)',
                background: isLight ? 'rgba(255,255,255,0.75)' : 'transparent',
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
                background: isLight ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.06)',
                borderColor: isLight ? 'rgba(15,23,42,0.18)' : 'rgba(255,255,255,0.16)',
                color: isLight ? '#0f172a' : '#ffffff',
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
        </div>
      </section>

      {/* 6 Interactive Capabilities Grid */}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px 48px' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 8 }}>
            Complete Journey Safety Ecosystem
          </h2>
          <p style={{ color: isLight ? '#475569' : '#94a3b8', fontSize: '0.98rem' }}>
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
                background: isLight ? '#ffffff' : '#131633',
                border: isLight ? '1px solid rgba(15,23,42,0.1)' : '1px solid rgba(255,255,255,0.08)',
                borderRadius: 16,
                padding: 24,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
                boxShadow: isLight ? '0 4px 16px rgba(15,23,42,0.05)' : 'none',
              }}
            >
              <div>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: isLight ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 14,
                  }}
                >
                  {item.icon}
                </div>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
                <p style={{ fontSize: '0.88rem', color: isLight ? '#475569' : '#94a3b8', lineHeight: 1.55 }}>{item.desc}</p>
              </div>
              <div style={{ color: isLight ? '#7c3aed' : '#c084fc', fontSize: '0.85rem', fontWeight: 600 }}>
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
            background: isLight
              ? 'linear-gradient(135deg, #ffffff 0%, #eef2ff 100%)'
              : 'linear-gradient(135deg, #131633 0%, #1e1b4b 100%)',
            borderRadius: 20,
            border: isLight ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid rgba(168, 85, 247, 0.25)',
            padding: 32,
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: 6 }}>
              Sustainability Model: Free for Individuals, SaaS for Institutions
            </h2>
            <p style={{ color: isLight ? '#475569' : '#cbd5e1', fontSize: '0.92rem' }}>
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
                background: isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.04)',
                borderRadius: 14,
                padding: 22,
                border: isLight ? '1px solid rgba(15,23,42,0.1)' : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div style={{ color: isLight ? '#059669' : '#34d399', fontWeight: 700, fontSize: '0.82rem' }}>INDIVIDUAL</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '6px 0 12px' }}>₹0 / Free</div>
              <p style={{ fontSize: '0.86rem', color: isLight ? '#334155' : '#cbd5e1', lineHeight: 1.6 }}>
                • Contextual route planning<br />
                • Shake, 2-Tap &amp; 3-Tap discreet triggers<br />
                • Trusted-contact web dashboard &amp; WebRTC<br />
                • Community hazard reporting
              </p>
            </div>

            <div
              style={{
                background: isLight ? 'rgba(124, 58, 237, 0.08)' : 'rgba(124, 58, 237, 0.16)',
                borderRadius: 14,
                padding: 22,
                border: '1px solid rgba(168, 85, 247, 0.5)',
              }}
            >
              <div style={{ color: isLight ? '#7c3aed' : '#c084fc', fontWeight: 700, fontSize: '0.82rem' }}>
                CAMPUS &amp; WORKPLACE SAAS
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '6px 0 12px' }}>
                Institutional Tier
              </div>
              <p style={{ fontSize: '0.86rem', color: isLight ? '#1e293b' : '#e2e8f0', lineHeight: 1.6, marginBottom: 14 }}>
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
                background: isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.04)',
                borderRadius: 14,
                padding: 22,
                border: isLight ? '1px solid rgba(15,23,42,0.1)' : '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <div style={{ color: isLight ? '#0284c7' : '#38bdf8', fontWeight: 700, fontSize: '0.82rem' }}>
                CIVIC &amp; TRANSIT PARTNERS
              </div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, margin: '6px 0 12px' }}>
                City API
              </div>
              <p style={{ fontSize: '0.86rem', color: isLight ? '#334155' : '#cbd5e1', lineHeight: 1.6 }}>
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
