import { useState, useEffect } from 'react';
import { api } from '../api.js';
import toast from 'react-hot-toast';

const today = new Date().toISOString().slice(0, 10);

function dayLabel(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short' }).slice(0, 2);
}

function dotClass(day, isToday) {
  const dateObj = new Date(day.date + 'T12:00:00');
  const now = new Date();
  const isFuture = dateObj > now && day.date !== today;
  if (isFuture) return 'future';
  if (day.done) return 'done';
  if (day.date === today) return 'today-undone';
  return 'past-undone';
}

export default function Habits({ onXP }) {
  const [data, setData] = useState({ habits: [], days: [] });
  const [form, setForm] = useState({ name: '', category: 'health', xp: 10 });

  const load = () => api.getHabits().then(setData).catch(() => {});

  useEffect(() => { load(); }, []);

  const toggleDay = async (habit, day) => {
    const dateObj = new Date(day.date + 'T12:00:00');
    if (dateObj > new Date() && day.date !== today) return; // no future
    const res = await api.logHabit(habit.id, day.date);
    if (res.logged) {
      const xpRes = await api.awardXP(habit.xp, `Habit: ${habit.name} on ${day.date}`);
      onXP(xpRes);
      toast.success(`+${habit.xp} XP — ${habit.name}!`, { icon: '✅' });
    }
    load();
  };

  const addHabit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    await api.createHabit(form);
    setForm({ name: '', category: 'health', xp: 10 });
    load();
  };

  const deleteHabit = async (id) => {
    await api.deleteHabit(id);
    load();
  };

  const weekPct = (habit) => {
    const total = habit.days.filter(d => {
      const dateObj = new Date(d.date + 'T12:00:00');
      return dateObj <= new Date();
    }).length;
    if (!total) return 0;
    const done = habit.days.filter(d => d.done).length;
    return Math.round((done / total) * 100);
  };

  return (
    <div className="page-content">
      <h2 className="page-title">Habits ✅</h2>

      {/* Add habit form */}
      <div className="card mb-16">
        <div className="section-title" style={{ marginBottom: 14 }}>Add a habit</div>
        <form onSubmit={addHabit}>
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label>Habit name</label>
              <input className="input" placeholder="e.g. Morning walk 🏃‍♀️" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select className="input" value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                <option value="health">Health</option>
                <option value="personal">Personal</option>
                <option value="career">Career</option>
                <option value="learning">Learning</option>
                <option value="finance">Finance</option>
                <option value="general">General</option>
              </select>
            </div>
            <div className="form-group" style={{ maxWidth: 100 }}>
              <label>XP</label>
              <input className="input" type="number" min="1" max="100" value={form.xp}
                onChange={e => setForm(f => ({ ...f, xp: parseInt(e.target.value) || 10 }))} />
            </div>
            <button className="btn btn-primary btn-sm" type="submit">+ Add</button>
          </div>
        </form>
      </div>

      {/* Day headers */}
      {data.habits.length === 0
        ? <div className="empty-state">No habits yet — add your first one above!</div>
        : (
          <div className="card">
            {/* Column headers */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'center', marginBottom: 8 }}>
              <div />
              <div style={{ display: 'flex', gap: 4 }}>
                {data.days.map(d => (
                  <div key={d} style={{ width: 28, textAlign: 'center', fontSize: '0.68rem', color: 'var(--muted)', fontWeight: 700 }}>
                    {dayLabel(d)}
                  </div>
                ))}
                <div style={{ width: 60 }} />
              </div>
            </div>

            <div className="stack">
              {data.habits.map(habit => (
                <div key={habit.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{habit.name}</div>
                      <div style={{ display: 'flex', gap: 6, marginTop: 4, alignItems: 'center' }}>
                        <span className={`pill pill-${habit.category}`}>{habit.category}</span>
                        <span className="xp-badge">+{habit.xp} XP</span>
                        <span className="text-muted text-sm">{weekPct(habit)}% this week</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    {habit.days.map(day => (
                      <div
                        key={day.date}
                        className={`habit-dot ${dotClass(day, day.date === today)}`}
                        title={day.date}
                        onClick={() => toggleDay(habit, day)}
                      >
                        {day.done ? '✓' : ''}
                      </div>
                    ))}
                    <button className="btn-icon" title="Delete habit" onClick={() => deleteHabit(habit.id)}>🗑</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      }
    </div>
  );
}
