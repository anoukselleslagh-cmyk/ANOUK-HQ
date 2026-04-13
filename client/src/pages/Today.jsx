import { useState, useEffect } from 'react';
import { api } from '../api.js';
import toast from 'react-hot-toast';

const today = new Date().toISOString().slice(0, 10);
const dayName = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function StatCard({ value, label, color }) {
  return (
    <div className="stat-card">
      <div className="stat-value" style={{ color }}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export default function Today({ user, onXP }) {
  const [focus, setFocus] = useState(user?.daily_focus || '');
  const [todos, setTodos] = useState([]);
  const [habits, setHabits] = useState([]);
  const [apps, setApps] = useState([]);

  useEffect(() => {
    Promise.all([api.getTodos(), api.getHabits(), api.getApps()])
      .then(([t, h, a]) => {
        setTodos(t);
        setHabits(h.habits || []);
        setApps(a);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setFocus(user?.daily_focus || '');
  }, [user]);

  const saveFocus = async () => {
    await api.updateFocus(focus).catch(() => {});
  };

  const toggleTodo = async (todo) => {
    const updated = await api.updateTodo(todo.id, { done: !todo.done });
    setTodos(prev => prev.map(t => t.id === todo.id ? updated : t));
    if (!todo.done) {
      const res = await api.awardXP(todo.xp, `Completed: ${todo.text}`);
      onXP(res);
      toast.success(`+${todo.xp} XP — task done!`, { icon: '⚡' });
    }
  };

  const toggleHabit = async (habit) => {
    const res = await api.logHabit(habit.id, today);
    if (res.logged) {
      const xpRes = await api.awardXP(habit.xp, `Habit: ${habit.name}`);
      onXP(xpRes);
      toast.success(`+${habit.xp} XP — habit logged!`, { icon: '✅' });
    }
    const h = await api.getHabits();
    setHabits(h.habits || []);
  };

  const urgentTodos = todos.filter(t => t.priority === 'urgent' && !t.done);
  const doneToday   = todos.filter(t => t.done).length;
  const appsSent    = apps.filter(a => ['applied','cold sent'].includes(a.status)).length;

  const todayHabits = habits.map(h => {
    const todayEntry = h.days?.find(d => d.date === today);
    return { ...h, doneToday: todayEntry?.done ?? false };
  });

  return (
    <div className="page-content">
      <h2 className="page-title">Good morning ☀️</h2>
      <p className="text-muted text-sm mb-16">{dayName}</p>

      {/* Stat cards */}
      <div className="stat-cards">
        <StatCard value={user?.xp ?? 0}   label="Total XP"      color="var(--lavender)" />
        <StatCard value={urgentTodos.length} label="Urgent tasks" color="var(--pink)" />
        <StatCard value={doneToday}        label="Done today"    color="var(--mint)" />
        <StatCard value={appsSent}         label="Apps sent"     color="var(--sky)" />
      </div>

      {/* Daily focus */}
      <div className="card mb-16">
        <div className="section-title mb-16" style={{ marginBottom: 10 }}>
          Today's focus 🎯
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            className="input"
            style={{ flex: 1 }}
            placeholder="What's the one thing that matters most today?"
            value={focus}
            onChange={e => setFocus(e.target.value)}
            onBlur={saveFocus}
          />
          <button className="btn btn-primary btn-sm" onClick={saveFocus}>Save</button>
        </div>
        {focus && (
          <p style={{ marginTop: 10, fontStyle: 'italic', color: 'var(--lavender)', fontWeight: 700, fontFamily: 'Fraunces, serif', fontSize: '1.05rem' }}>
            "{focus}"
          </p>
        )}
      </div>

      {/* Urgent todos */}
      <div className="card mb-16">
        <div className="section-header">
          <div className="section-title">Urgent to-dos</div>
          <span className="pill pill-urgent">{urgentTodos.length} remaining</span>
        </div>
        {urgentTodos.length === 0
          ? <div className="empty-state">All clear! 🎉</div>
          : (
            <div className="stack">
              {urgentTodos.map(t => (
                <div key={t.id} className="todo-item">
                  <button
                    className={`todo-check ${t.done ? 'checked' : ''}`}
                    onClick={() => toggleTodo(t)}
                  >
                    {t.done && '✓'}
                  </button>
                  <span className={`todo-text ${t.done ? 'struck' : ''}`}>{t.text}</span>
                  <span className={`pill pill-${t.category}`}>{t.category}</span>
                  <span className="xp-badge">+{t.xp} XP</span>
                </div>
              ))}
            </div>
          )
        }
      </div>

      {/* Today's habits */}
      <div className="card">
        <div className="section-header">
          <div className="section-title">Today's habits</div>
          <span className="text-muted text-sm">
            {todayHabits.filter(h => h.doneToday).length}/{todayHabits.length} done
          </span>
        </div>
        <div className="stack">
          {todayHabits.map(h => (
            <div key={h.id} className="todo-item">
              <button
                className={`todo-check ${h.doneToday ? 'checked' : ''}`}
                onClick={() => toggleHabit(h)}
              >
                {h.doneToday && '✓'}
              </button>
              <span className="todo-text">{h.name}</span>
              <span className={`pill pill-${h.category}`}>{h.category}</span>
              <span className="xp-badge">+{h.xp} XP</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
