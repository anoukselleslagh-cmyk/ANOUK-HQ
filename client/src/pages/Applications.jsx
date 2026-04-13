import { useState, useEffect } from 'react';
import { api } from '../api.js';
import toast from 'react-hot-toast';

const STATUSES = ['applied', 'cold sent', 'interview', 'offer', 'rejected'];

const STATUS_EMOJI = {
  'applied':   '📤',
  'cold sent': '📧',
  'interview': '🎤',
  'offer':     '🎉',
  'rejected':  '❌',
};

function statusClass(s) {
  return 'status-' + s.replace(' ', '-');
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr);
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'today';
  if (days === 1) return '1 day ago';
  return `${days} days ago`;
}

export default function Applications({ onXP }) {
  const [apps, setApps] = useState([]);
  const [form, setForm] = useState({ company: '', role: '', status: 'applied', notes: '' });

  const load = () => api.getApps().then(setApps).catch(() => {});
  useEffect(() => { load(); }, []);

  const addApp = async (e) => {
    e.preventDefault();
    if (!form.company || !form.role) return;
    await api.createApp(form);
    setForm({ company: '', role: '', status: 'applied', notes: '' });
    load();
  };

  const changeStatus = async (app, newStatus) => {
    const res = await api.updateApp(app.id, { status: newStatus });
    if (res.xpGained) {
      const xpRes = await api.awardXP(res.xpGained, res.xpReason);
      onXP(xpRes);
      toast.success(`+${res.xpGained} XP — ${res.xpReason}`, { icon: '🎉', duration: 4000 });
    }
    load();
  };

  const deleteApp = async (id) => {
    await api.deleteApp(id);
    load();
  };

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = apps.filter(a => a.status === s).length;
    return acc;
  }, {});

  return (
    <div className="page-content">
      <h2 className="page-title">Applications 💼</h2>

      {/* Stat strip */}
      <div className="stat-cards" style={{ gridTemplateColumns: `repeat(5, 1fr)` }}>
        {STATUSES.map(s => (
          <div key={s} className="stat-card">
            <div className="stat-value" style={{ fontSize: '1.6rem' }}>{STATUS_EMOJI[s]} {counts[s]}</div>
            <div className="stat-label" style={{ textTransform: 'capitalize' }}>{s}</div>
          </div>
        ))}
      </div>

      {/* Add form */}
      <div className="card mb-16">
        <div className="section-title" style={{ marginBottom: 14 }}>Log an application</div>
        <form onSubmit={addApp}>
          <div className="form-row">
            <div className="form-group">
              <label>Company</label>
              <input className="input" placeholder="e.g. Abacum" value={form.company}
                onChange={e => setForm(f => ({ ...f, company: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Role</label>
              <input className="input" placeholder="e.g. Data Analyst Intern" value={form.role}
                onChange={e => setForm(f => ({ ...f, role: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select className="input" value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                {STATUSES.map(s => <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ flex: 2 }}>
              <label>Notes</label>
              <input className="input" placeholder="Any notes..." value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
            <button className="btn btn-primary btn-sm" type="submit">+ Add</button>
          </div>
        </form>
      </div>

      {/* Applications table */}
      {apps.length === 0
        ? <div className="empty-state">No applications yet — start sending! 📤</div>
        : (
          <div className="card">
            <div className="stack">
              {apps.map(app => (
                <div key={app.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>{app.company}</div>
                    <div className="text-muted text-sm">{app.role}</div>
                    {app.notes && <div className="text-muted text-sm">{app.notes}</div>}
                  </div>
                  <div className="text-muted text-sm">{timeAgo(app.applied_at)}</div>
                  <select
                    className={`pill ${statusClass(app.status)}`}
                    value={app.status}
                    onChange={e => changeStatus(app, e.target.value)}
                    style={{ border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em', borderRadius: 20, padding: '2px 9px' }}
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{STATUS_EMOJI[s]} {s}</option>)}
                  </select>
                  <button className="btn-icon" onClick={() => deleteApp(app.id)}>🗑</button>
                </div>
              ))}
            </div>
          </div>
        )
      }
    </div>
  );
}
