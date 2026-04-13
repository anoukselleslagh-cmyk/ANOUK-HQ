import { useState, useEffect } from 'react';
import { api } from '../api.js';
import toast from 'react-hot-toast';

const CATEGORY_COLORS = {
  career:   'var(--lavender)',
  health:   'var(--mint)',
  learning: 'var(--sky)',
  finance:  'var(--yellow)',
  personal: 'var(--peach)',
  general:  'var(--muted)',
};

function progressColor(pct) {
  if (pct >= 100) return 'var(--mint)';
  if (pct >= 70)  return 'var(--sky)';
  if (pct >= 40)  return 'var(--lavender)';
  if (pct >= 20)  return 'var(--yellow)';
  return 'var(--pink)';
}

export default function Goals({ onXP }) {
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState({ title: '', category: 'career', progress: 0 });
  const [drafts, setDrafts] = useState({});

  const load = () => api.getGoals().then(setGoals).catch(() => {});
  useEffect(() => { load(); }, []);

  const addGoal = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await api.createGoal(form);
    setForm({ title: '', category: 'career', progress: 0 });
    load();
  };

  const updateProgress = async (goal, newPct) => {
    const res = await api.updateGoal(goal.id, { progress: newPct });
    if (res.bonusEarned) {
      const xpRes = await api.awardXP(50, `Goal completed: ${goal.title}`);
      onXP(xpRes);
      toast.success('+50 XP BONUS — Goal 100% complete! 🎉', { duration: 4000, icon: '🏆' });
    }
    load();
    setDrafts(d => ({ ...d, [goal.id]: undefined }));
  };

  const deleteGoal = async (id) => {
    await api.deleteGoal(id);
    load();
  };

  return (
    <div className="page-content">
      <h2 className="page-title">Goals 🎯</h2>

      {/* Add form */}
      <div className="card mb-16">
        <div className="section-title" style={{ marginBottom: 14 }}>Add a goal</div>
        <form onSubmit={addGoal}>
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label>Goal</label>
              <input className="input" placeholder="e.g. Land a summer internship in Barcelona"
                value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select className="input" value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                <option value="career">Career</option>
                <option value="health">Health</option>
                <option value="learning">Learning</option>
                <option value="finance">Finance</option>
                <option value="personal">Personal</option>
                <option value="general">General</option>
              </select>
            </div>
            <div className="form-group" style={{ maxWidth: 120 }}>
              <label>Starting progress (%)</label>
              <input className="input" type="number" min="0" max="100" value={form.progress}
                onChange={e => setForm(f => ({ ...f, progress: parseInt(e.target.value) || 0 }))} />
            </div>
            <button className="btn btn-primary btn-sm" type="submit">+ Add</button>
          </div>
        </form>
      </div>

      {/* Goals list */}
      {goals.length === 0
        ? <div className="empty-state">No goals yet — add your first one above!</div>
        : (
          <div className="stack">
            {goals.map(goal => {
              const pct = drafts[goal.id] !== undefined ? drafts[goal.id] : goal.progress;
              const color = progressColor(pct);

              return (
                <div key={goal.id} className="card">
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>{goal.title}</div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <span className={`pill pill-${goal.category}`}>{goal.category}</span>
                        {goal.progress >= 100 && <span className="pill" style={{ background: 'rgba(6,214,160,0.15)', color: 'var(--mint)' }}>COMPLETE 🎉</span>}
                      </div>
                    </div>
                    <div style={{ fontFamily: 'Fraunces, serif', fontSize: '1.4rem', fontWeight: 700, color, minWidth: 54, textAlign: 'right' }}>
                      {pct}%
                    </div>
                    <button className="btn-icon" onClick={() => deleteGoal(goal.id)}>🗑</button>
                  </div>

                  <div className="progress-bar" style={{ marginBottom: 10 }}>
                    <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={pct}
                    onChange={e => setDrafts(d => ({ ...d, [goal.id]: parseInt(e.target.value) }))}
                    onMouseUp={() => updateProgress(goal, pct)}
                    onTouchEnd={() => updateProgress(goal, pct)}
                    style={{ '--track-color': `${color}33` }}
                  />
                </div>
              );
            })}
          </div>
        )
      }
    </div>
  );
}
