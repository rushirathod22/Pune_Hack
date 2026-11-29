import React, { useEffect, useState } from 'react';
import { PhoneCall, Save, UserPlus, CheckCircle2 } from 'lucide-react';
import { fetchContacts, updateContact, createContact } from '../api';
import type { TrustedContact } from '../types';

interface Props {
  onContactsUpdated?: (contacts: TrustedContact[]) => void;
}

export const EmergencyContactSettings: React.FC<Props> = ({ onContactsUpdated }) => {
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [primaryId, setPrimaryId] = useState<string>('');
  const [primaryName, setPrimaryName] = useState('Primary Emergency Contact');
  const [primaryPhone, setPrimaryPhone] = useState('+91 9545696585');
  const [primaryRel, setPrimaryRel] = useState('Parent');
  const [savedMsg, setSavedMsg] = useState('');

  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRel, setNewRel] = useState('Family');

  const load = async () => {
    try {
      const list = await fetchContacts();
      setContacts(list);
      if (onContactsUpdated) onContactsUpdated(list);
      if (list.length > 0) {
        setPrimaryId(list[0].id);
        setPrimaryName(list[0].name);
        setPrimaryPhone(list[0].phone);
        setPrimaryRel(list[0].relationship);
      }
    } catch {
      // ignore if backend offline
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSavePrimary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!primaryPhone.trim()) return;
    if (primaryId) {
      await updateContact(primaryId, {
        name: primaryName.trim(),
        phone: primaryPhone.trim(),
        relationship: primaryRel.trim(),
      });
    } else {
      await createContact({
        name: primaryName.trim(),
        phone: primaryPhone.trim(),
        relationship: primaryRel.trim(),
        priority: 1,
      });
    }
    setSavedMsg('Emergency call number saved!');
    setTimeout(() => setSavedMsg(''), 3000);
    await load();
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    await createContact({
      name: newName.trim(),
      phone: newPhone.trim(),
      relationship: newRel.trim() || 'Family',
      priority: contacts.length + 1,
    });
    setNewName('');
    setNewPhone('');
    await load();
  };

  return (
    <div>
      <div className="card-dark">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 4 }}>
          Save Emergency Call Number & Trusted Contacts
        </h2>
        <p style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>
          Sathi AI calls and sends live location alerts to your saved emergency contact number when 2-Tap or 3-Tap is triggered.
        </p>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-title">
            <PhoneCall size={19} color="#7c3aed" />
            <span>Primary Emergency Call Number (Priority 1)</span>
          </div>

          <form onSubmit={handleSavePrimary} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="telemetry-label">Contact Name</label>
              <input
                type="text"
                className="chat-input"
                style={{ width: '100%', marginTop: 4 }}
                value={primaryName}
                onChange={(e) => setPrimaryName(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="telemetry-label">Emergency Phone Number</label>
              <input
                type="tel"
                className="chat-input"
                style={{ width: '100%', marginTop: 4, fontWeight: 600 }}
                value={primaryPhone}
                onChange={(e) => setPrimaryPhone(e.target.value)}
                placeholder="+91 9545696585"
                required
              />
            </div>

            <div>
              <label className="telemetry-label">Relationship (Used by Sathi AI during call)</label>
              <select
                className="chat-input"
                style={{ width: '100%', marginTop: 4 }}
                value={primaryRel}
                onChange={(e) => setPrimaryRel(e.target.value)}
              >
                <option value="Parent">Parent (Mother / Father)</option>
                <option value="Guardian">Guardian</option>
                <option value="Sibling">Sibling (Brother / Sister)</option>
                <option value="Spouse">Spouse / Partner</option>
                <option value="Friend">Trusted Friend</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary">
              <Save size={16} />
              <span>Save Emergency Call Number</span>
            </button>

            {savedMsg && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#047857', fontSize: '0.88rem', fontWeight: 600 }}>
                <CheckCircle2 size={16} />
                <span>{savedMsg}</span>
              </div>
            )}
          </form>
        </div>

        <div className="card">
          <div className="card-title">
            <UserPlus size={19} color="#10b981" />
            <span>Add Backup Contact & Saved Directory</span>
          </div>

          <form onSubmit={handleAddContact} style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
            <input
              type="text"
              className="chat-input"
              placeholder="Backup Contact Name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <input
              type="tel"
              className="chat-input"
              placeholder="Phone (+91 ...)"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
            />
            <button type="submit" className="btn btn-outline">
              + Add Backup Contact
            </button>
          </form>

          {contacts.map((c) => (
            <div key={c.id} className="facility-item">
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  {c.name} <span style={{ color: '#7c3aed', fontSize: '0.78rem' }}>(Priority {c.priority})</span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {c.phone} • {c.relationship}
                </div>
              </div>
              <span className="status-badge resolved" style={{ padding: '2px 8px', fontSize: '0.72rem' }}>
                Active
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
