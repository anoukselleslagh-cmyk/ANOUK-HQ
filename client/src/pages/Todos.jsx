import { useState, useEffect } from 'react';
import { api } from '../api.js';
import toast from 'react-hot-toast';

const PRIORITY_ORDER = { urgent: 0, normal: 1 };

export default function Todos({ onXP }) {
  const [todos, setTodos] = useState([]);
  const [form, setForm] = useState({ text: '', category: 'general', priority: 'normal', xp: 10, detail: '' });
  const [showDone, setShowDone] = useState(false);

  const load = () => api.getTodos().then(setTodos).catch(() => {});
  useEffect(() => { load(); }, []);

  const addTodo = async (e) => {
    e.preventDefault();
    if (!form.text.trim()) return;
    await api.createTodo(form);
    setForm({ text: '', category: 'general', priority: 'normal', xp: 10, detail: '' });
    load();
  };

  const toggleTodo = async (todo) => {
    const updated = await api.updateTodo(todo.id, { done: !todo.done });
    setTodos(prev => prev.map(t => t.id === todo.id ? updated : t));
    if (!todo.done) {
      const xpRes = await api.awardXP(todo.xp, `Todo: ${todo.text}`);
      onXP(xpRes);
      toast.success(`+${todo.xp} XP — task done!`, { icon: '⚡' });
    }
  };

  const deleteTodo = async (id) => {
    await api.deleteTodo(id);
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  const urgent = todos.filter(t => t.priority === 'urgent' && !t.done)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const normal = todos.filter(t => t.priority === 'normal' && !t.done)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  const done   = todos.filter(t => t.done)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const TodoItem = ({ todo }) => (
    <div className={`todo-item ${todo.done ? 'done-item' : ''}`}>
      <button className={`todo-check ${todo.done ? 'checked' : ''}`} onClick={() => toggleTodo(todo)}>
        {todo.done && '✓'}
      </button>
      <div style={{ flex: 1 }}>
        <div className={`todo-text ${todo.done ? 'struck' : ''}`}>{todo.text}</div>
        {todo.detail && <div className="text-muted text-sm" style={{ marginTop: 2 }}>{todo.detail}</div>}
        {todo.url && (
          <a href={todo.url} target="_blank" rel="noopener noreferrer"
            className="text-sm" style={{ color: 'var(--sky)' }}>
            🔗 View posting
          </a>
        )}
      </div>
      <span className={`pill pill-${todo.category}`}>{todo.category}</span>
      <span className={`pill pill-${todo.priority}`}>{todo.priority}</span>
      <span className="xp-badge">+{todo.xp} XP</span>
      <button className="btn-icon" onClick={() => deleteTodo(todo.id)}>🗑</button>
    </div>
  );

  return (
    <div className="page-content">
      <h2 className="page-title">To-do list 📋</h2>

      {/* Add form */}
      <div className="card mb-16">
        <div className="section-title" style={{ marginBottom: 14 }}>Add a task</div>
        <form onSubmit={addTodo}>
          <div className="form-row">
            <div className="form-group" style={{ flex: 3 }}>
              <label>Task</label>
              <input className="input" placeholder="What needs doing?" value={form.text}
                onChange={e => setForm(f => ({ ...f, text: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select className="input" value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                <option value="career">Career</option>
                <option value="admin">Admin</option>
                <option value="health">Health</option>
                <option value="learning">Learning</option>
                <option value="finance">Finance</option>
                <option value="personal">Personal</option>
                <option value="general">General</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select className="input" value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                <option value="urgent">Urgent</option>
                <option value="normal">Normal</option>
              </select>
            </div>
            <div className="form-group" style={{ maxWidth: 80 }}>
              <label>XP</label>
              <input className="input" type="number" min="1" max="200" value={form.xp}
                onChange={e => setForm(f => ({ ...f, xp: parseInt(e.target.value) || 10 }))} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group" style={{ flex: 1 }}>
              <label>Notes / detail (optional)</label>
              <input className="input" placeholder="Extra context..." value={form.detail}
                onChange={e => setForm(f => ({ ...f, detail: e.target.value }))} />
            </div>
            <button className="btn btn-primary btn-sm" type="submit">+ Add</button>
          </div>
        </form>
      </div>

      {/* Urgent */}
      {urgent.length > 0 && (
        <div className="mb-16">
          <div className="section-header">
            <div className="section-title" style={{ color: 'var(--pink)' }}>Urgent 🔥</div>
            <span className="pill pill-urgent">{urgent.length}</span>
          </div>
          <div className="stack">
            {urgent.map(t => <TodoItem key={t.id} todo={t} />)}
          </div>
        </div>
      )}

      {/* Normal */}
      {normal.length > 0 && (
        <div className="mb-16">
          <div className="section-header">
            <div className="section-title">To do</div>
            <span className="pill pill-normal">{normal.length}</span>
          </div>
          <div className="stack">
            {normal.map(t => <TodoItem key={t.id} todo={t} />)}
          </div>
        </div>
      )}

      {urgent.length === 0 && normal.length === 0 && (
        <div className="empty-state">No active tasks — enjoy the day! 🌸</div>
      )}

      {/* Done */}
      {done.length > 0 && (
        <div>
          <div className="section-header" style={{ marginTop: 24 }}>
            <div className="section-title text-muted">Done ({done.length})</div>
            <button className="btn btn-ghost btn-sm" onClick={() => setShowDone(s => !s)}>
              {showDone ? 'Hide' : 'Show'}
            </button>
          </div>
          {showDone && (
            <div className="stack">
              {done.map(t => <TodoItem key={t.id} todo={t} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
