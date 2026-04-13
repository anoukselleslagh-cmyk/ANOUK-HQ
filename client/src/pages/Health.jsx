import { useState, useEffect } from 'react';
import { api } from '../api.js';
import toast from 'react-hot-toast';

const WORKOUT_TYPES = ['Run', 'Walk', 'Gym', 'Yoga', 'Swim', 'Cycling', 'HIIT', 'Football', 'Dance', 'Other'];

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr);
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}

export default function Health({ onXP }) {
  const [data, setData] = useState({ workouts: [], weekCount: 0, weekTarget: 4, total: 0 });
  const [form, setForm] = useState({ type: 'Run', duration: '', notes: '', xp: 20 });

  const load = () => api.getWorkouts().then(setData).catch(() => {});
  useEffect(() => { load(); }, []);

  const logWorkout = async (e) => {
    e.preventDefault();
    if (!form.type) return;
    await api.logWorkout({ ...form, duration: form.duration ? parseInt(form.duration) : null });
    const xpRes = await api.awardXP(form.xp, `Workout: ${form.type}`);
    onXP(xpRes);
    toast.success(`+${form.xp} XP — workout logged! 💪`, { icon: '🏃‍♀️' });
    setForm({ type: 'Run', duration: '', notes: '', xp: 20 });
    load();
  };

  const deleteWorkout = async (id) => {
    await api.deleteWorkout(id);
    load();
  };

  const weekPct = Math.min(100, Math.round((data.weekCount / data.weekTarget) * 100));

  return (
    <div className="page-content">
      <h2 className="page-title">Health & sport 🏃‍♀️</h2>

      {/* Stats */}
      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--mint)' }}>{data.weekCount}</div>
          <div className="stat-label">This week</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--sky)' }}>{data.weekTarget}</div>
          <div className="stat-label">Weekly target</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--lavender)' }}>{data.total}</div>
          <div className="stat-label">Total workouts</div>
        </div>
      </div>

      {/* Weekly progress bar */}
      <div className="card mb-16">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <div className="section-title">This week's progress</div>
          <span style={{ fontFamily: 'Fraunces, serif', fontWeight: 700, color: weekPct >= 100 ? 'var(--mint)' : 'var(--lavender)' }}>
            {data.weekCount}/{data.weekTarget}
          </span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${weekPct}%`, background: weekPct >= 100 ? 'var(--mint)' : 'var(--lavender)' }} />
        </div>
        {weekPct >= 100 && (
          <div style={{ marginTop: 10, color: 'var(--mint)', fontWeight: 700 }}>
            Weekly goal smashed! 🎉 Keep it up!
          </div>
        )}
      </div>

      {/* Log workout form */}
      <div className="card mb-16">
        <div className="section-title" style={{ marginBottom: 14 }}>Log a workout</div>
        <form onSubmit={logWorkout}>
          <div className="form-row">
            <div className="form-group">
              <label>Type</label>
              <select className="input" value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {WORKOUT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ maxWidth: 120 }}>
              <label>Duration (min)</label>
              <input className="input" type="number" min="1" placeholder="30" value={form.duration}
                onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} />
            </div>
            <div className="form-group" style={{ maxWidth: 80 }}>
              <label>XP</label>
              <input className="input" type="number" min="1" max="100" value={form.xp}
                onChange={e => setForm(f => ({ ...f, xp: parseInt(e.target.value) || 20 }))} />
            </div>
            <div className="form-group" style={{ flex: 2 }}>
              <label>Notes</label>
              <input className="input" placeholder="How did it go?" value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
            <button className="btn btn-primary btn-sm" type="submit">+ Log</button>
          </div>
        </form>
      </div>

      {/* History */}
      <div className="card">
        <div className="section-title" style={{ marginBottom: 14 }}>Workout history</div>
        {data.workouts.length === 0
          ? <div className="empty-state">No workouts logged yet — let's get moving! 🏋️</div>
          : (
            <div className="stack">
              {data.workouts.map(w => (
                <div key={w.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '1.4rem' }}>
                    {w.type === 'Run' ? '🏃‍♀️' : w.type === 'Gym' ? '🏋️' : w.type === 'Yoga' ? '🧘' : w.type === 'Swim' ? '🏊' : w.type === 'Cycling' ? '🚴' : '💪'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>{w.type}</div>
                    <div className="text-muted text-sm">
                      {w.duration ? `${w.duration} min` : ''} {w.notes ? `— ${w.notes}` : ''}
                    </div>
                  </div>
                  <div className="text-muted text-sm">{timeAgo(w.logged_at)}</div>
                  <span className="xp-badge">+{w.xp} XP</span>
                  <button className="btn-icon" onClick={() => deleteWorkout(w.id)}>🗑</button>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  );
}
