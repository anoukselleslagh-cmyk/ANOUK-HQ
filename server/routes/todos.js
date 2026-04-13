import { Router } from 'express';
import db from '../db.js';

const router = Router();

// GET /api/todos
router.get('/', (req, res) => {
  const todos = db.prepare('SELECT * FROM todos ORDER BY done ASC, created_at DESC').all();
  res.json(todos);
});

// POST /api/todos
router.post('/', (req, res) => {
  const { text, category = 'general', priority = 'normal', xp = 10, url = '', detail = '' } = req.body;
  if (!text) return res.status(400).json({ error: 'text required' });

  const result = db.prepare(
    'INSERT INTO todos (text, category, priority, xp, url, detail) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(text, category, priority, xp, url, detail);

  const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(todo);
});

// PATCH /api/todos/:id — update (toggle done, change fields)
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);
  if (!todo) return res.status(404).json({ error: 'Not found' });

  const { text, category, priority, xp, done, url, detail } = req.body;

  const updated = {
    text: text ?? todo.text,
    category: category ?? todo.category,
    priority: priority ?? todo.priority,
    xp: xp ?? todo.xp,
    done: done !== undefined ? (done ? 1 : 0) : todo.done,
    url: url ?? todo.url,
    detail: detail ?? todo.detail,
  };

  db.prepare(`UPDATE todos SET text=?, category=?, priority=?, xp=?, done=?, url=?, detail=? WHERE id=?`)
    .run(updated.text, updated.category, updated.priority, updated.xp, updated.done, updated.url, updated.detail, id);

  res.json(db.prepare('SELECT * FROM todos WHERE id = ?').get(id));
});

// DELETE /api/todos/:id
router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM todos WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;
