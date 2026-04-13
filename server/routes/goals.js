import { Router } from 'express';
import db from '../db.js';

const router = Router();

// GET /api/goals
router.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM goals ORDER BY created_at ASC').all());
});

// POST /api/goals
router.post('/', (req, res) => {
  const { title, category = 'general', progress = 0 } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });

  const result = db.prepare('INSERT INTO goals (title, category, progress) VALUES (?, ?, ?)').run(title, category, progress);
  res.status(201).json(db.prepare('SELECT * FROM goals WHERE id = ?').get(result.lastInsertRowid));
});

// PATCH /api/goals/:id
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const goal = db.prepare('SELECT * FROM goals WHERE id = ?').get(id);
  if (!goal) return res.status(404).json({ error: 'Not found' });

  const { title, category, progress } = req.body;
  const newProgress = progress !== undefined ? progress : goal.progress;
  const wasComplete = goal.progress >= 100;
  const nowComplete = newProgress >= 100;

  db.prepare('UPDATE goals SET title=?, category=?, progress=? WHERE id=?')
    .run(title ?? goal.title, category ?? goal.category, newProgress, id);

  // Return whether a 50 XP bonus should be awarded
  const bonusEarned = !wasComplete && nowComplete && !goal.bonus_awarded;
  if (bonusEarned) {
    db.prepare('UPDATE goals SET bonus_awarded = 1 WHERE id = ?').run(id);
  }

  res.json({ goal: db.prepare('SELECT * FROM goals WHERE id = ?').get(id), bonusEarned });
});

// DELETE /api/goals/:id
router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM goals WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;
