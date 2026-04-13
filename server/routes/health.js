import { Router } from 'express';
import db from '../db.js';

const router = Router();

// GET /api/health/workouts
router.get('/workouts', (req, res) => {
  const workouts = db.prepare('SELECT * FROM workouts ORDER BY logged_at DESC').all();

  // Weekly count: workouts since last Monday
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon...
  const daysToMon = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - daysToMon);
  monday.setHours(0, 0, 0, 0);
  const monISO = monday.toISOString().slice(0, 10);

  const weekCount = db.prepare(
    "SELECT COUNT(*) as c FROM workouts WHERE logged_at >= ?"
  ).get(monISO).c;

  res.json({ workouts, weekCount, weekTarget: 4, total: workouts.length });
});

// POST /api/health/workouts
router.post('/workouts', (req, res) => {
  const { type, duration, notes = '', xp = 20 } = req.body;
  if (!type) return res.status(400).json({ error: 'type required' });

  const result = db.prepare(
    'INSERT INTO workouts (type, duration, notes, xp) VALUES (?, ?, ?, ?)'
  ).run(type, duration ?? null, notes, xp);

  res.status(201).json(db.prepare('SELECT * FROM workouts WHERE id = ?').get(result.lastInsertRowid));
});

// DELETE /api/health/workouts/:id
router.delete('/workouts/:id', (req, res) => {
  const result = db.prepare('DELETE FROM workouts WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;
