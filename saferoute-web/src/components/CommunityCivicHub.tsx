import React, { useEffect, useState } from 'react';
import { ShieldCheck, AlertOctagon, CheckCircle, ThumbsUp, PlusCircle } from 'lucide-react';
import type { CommunityReport, CivicAnalytics } from '../types';
import {
  fetchCommunityReports,
  createCommunityReport,
  verifyCommunityReport,
  resolveCommunityReport,
  fetchCivicAnalytics,
} from '../api';

export const CommunityCivicHub: React.FC = () => {
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [analytics, setAnalytics] = useState<CivicAnalytics | null>(null);
  const [category, setCategory] = useState('POOR_LIGHTING');
  const [areaLabel, setAreaLabel] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState(4);
  const [submitting, setSubmitting] = useState(false);

  const loadAll = async () => {
    try {
      const [reps, ana] = await Promise.all([fetchCommunityReports(), fetchCivicAnalytics()]);
      setReports(reps);
      setAnalytics(ana);
    } catch {
      // Backend offline notice handled silently
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 5) return;
    setSubmitting(true);
    try {
      await createCommunityReport({
        category,
        description: description.trim(),
        latitude: 12.9716 + (Math.random() - 0.5) * 0.02,
        longitude: 77.5946 + (Math.random() - 0.5) * 0.02,
        area_label: areaLabel.trim() || 'MG Road Corridor',
        severity,
      });
      setAreaLabel('');
      setDescription('');
      await loadAll();
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (id: string) => {
    await verifyCommunityReport(id);
    await loadAll();
  };

  const handleResolve = async (id: string) => {
    await resolveCommunityReport(id);
    await loadAll();
  };

  return (
    <div>
      <div className="card-dark">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 4 }}>
              Community Safety & Institutional Civic Hub
            </h2>
            <p style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>
              Anonymized hazard reporting with moderation, expiry dates, and civic resolution metrics.
            </p>
          </div>
          <span className="status-badge resolved">Zero PII Stored</span>
        </div>

        {analytics && (
          <div className="telemetry-grid" style={{ marginTop: 16 }}>
            <div className="telemetry-item" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.12)' }}>
              <div className="telemetry-label" style={{ color: '#cbd5e1' }}>Total Reports</div>
              <div className="telemetry-value" style={{ color: '#ffffff', fontSize: '1.4rem' }}>{analytics.total_reports}</div>
            </div>
            <div className="telemetry-item" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.12)' }}>
              <div className="telemetry-label" style={{ color: '#cbd5e1' }}>Active / Verified</div>
              <div className="telemetry-value" style={{ color: '#fbbf24', fontSize: '1.4rem' }}>{analytics.active_or_verified}</div>
            </div>
            <div className="telemetry-item" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.12)' }}>
              <div className="telemetry-label" style={{ color: '#cbd5e1' }}>Civic Resolved</div>
              <div className="telemetry-value" style={{ color: '#34d399', fontSize: '1.4rem' }}>
                {analytics.resolved_count} ({analytics.resolution_rate_percent}%)
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="dashboard-grid">
        {/* Submit Anonymized Report */}
        <div className="card">
          <div className="card-title">
            <PlusCircle size={19} color="#7c3aed" />
            <span>Submit Anonymized Route Hazard</span>
          </div>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="telemetry-label">Hazard Category</label>
              <select
                className="chat-input"
                style={{ width: '100%', marginTop: 4 }}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="POOR_LIGHTING">Poor Street Lighting</option>
                <option value="HARASSMENT_HOTSPOT">Harassment Hotspot</option>
                <option value="BROKEN_FOOTPATH">Broken Footpath / Obstacle</option>
                <option value="ISOLATED_STRETCH">Isolated Stretch</option>
                <option value="TRANSIT_ISSUE">Unsafe Transit Stop</option>
              </select>
            </div>
            <div>
              <label className="telemetry-label">Location / Landmark</label>
              <input
                type="text"
                className="chat-input"
                style={{ width: '100%', marginTop: 4 }}
                placeholder="e.g., Indiranagar Metro Gate 2"
                value={areaLabel}
                onChange={(e) => setAreaLabel(e.target.value)}
              />
            </div>
            <div>
              <label className="telemetry-label">Condition Details (No personal info)</label>
              <input
                type="text"
                className="chat-input"
                style={{ width: '100%', marginTop: 4 }}
                placeholder="Describe lighting, footpath, or safety concern..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="telemetry-label">Severity (1–5): {severity}</label>
              <input
                type="range"
                min={1}
                max={5}
                value={severity}
                onChange={(e) => setSeverity(Number(e.target.value))}
                style={{ width: '100%', marginTop: 4 }}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Community Report'}
            </button>
          </form>
        </div>

        {/* Active & Resolved Reports */}
        <div className="card">
          <div className="card-title">
            <AlertOctagon size={19} color="#ef4444" />
            <span>Community-Verified Reports ({reports.length})</span>
          </div>
          {reports.map((r) => (
            <div
              key={r.id}
              style={{
                padding: 12,
                border: '1px solid var(--border)',
                borderRadius: 10,
                marginBottom: 10,
                background: r.status === 'RESOLVED' ? '#f0fdf4' : '#ffffff',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontWeight: 700, fontSize: '0.86rem', color: '#7c3aed' }}>
                  {r.category.replace(/_/g, ' ')} • {r.area_label}
                </span>
                <span
                  className={`status-badge ${r.status === 'RESOLVED' ? 'resolved' : 'escalated'}`}
                  style={{ padding: '2px 8px', fontSize: '0.72rem' }}
                >
                  {r.status}
                </span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: 8 }}>{r.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                <span>Verifications: {r.verifications_count} • Severity: {r.severity}/5</span>
                {r.status !== 'RESOLVED' && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className="btn btn-outline"
                      style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      onClick={() => handleVerify(r.id)}
                    >
                      <ThumbsUp size={12} />
                      <span>Verify</span>
                    </button>
                    <button
                      className="btn btn-safe"
                      style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      onClick={() => handleResolve(r.id)}
                    >
                      <CheckCircle size={12} />
                      <span>Resolve</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
