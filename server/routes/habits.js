import { Router } from 'express';
import db from '../db.js';

const router = Router();

// GET /api/habits — all habits with last-7-days logs
router.get('/', (req, res) => {
  const habits = db.prepare('SELECT * FROM habits WHERE active = 1 ORDER BY created_at ASC').all();

  // Build 7-day window (Mon to Sun of current week, or last 7 days)
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }

  const result = habits.map(h => {
    const logs = db.prepare(
      'SELECT date FROM habit_logs WHERE habit_id = ? AND date >= ?'
    ).all(h.id, days[0]);
    const doneSet = new Set(logs.map(l => l.date));
    return { ...h, days: days.map(d => ({ date: d, done: doneSet.has(d) })) };
  });

  res.json({ habits: result, days });
});

// POST /api/habits — create habit
router.post('/', (req, res) => {
  const { name, category = 'general', xp = 10 } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });

  const result = db.prepare('INSERT INTO habits (name, category, xp) VALUES (?, ?, ?)').run(name, category, xp);
  res.status(201).json(db.prepare('SELECT * FROM habits WHERE id = ?').get(result.lastInsertRowid));
});

// POST /api/habits/:id/log — toggle a day
router.post('/:id/log', (req, res) => {
  const { id } = req.params;
  const { date } = req.body; // 'YYYY-MM-DD'
  if (!date) return res.status(400).json({ error: 'date required' });

  const existing = db.prepare('SELECT id FROM habit_logs WHERE habit_id = ? AND date = ?').get(id, date);

  if (existing) {
    db.prepare('DELETE FROM habit_logs WHERE habit_id = ? AND date = ?').run(id, date);
    res.json({ logged: false });
  } else {
    db.prepare('INSERT INTO habit_logs (habit_id, date) VALUES (?, ?)').run(id, date);
    const habit = db.prepare('SELECT * FROM habits WHERE id = ?').get(id);
    res.json({ logged: true, xp: habit?.xp ?? 10 });
  }
});

// DELETE /api/habits/:id
router.delete('/:id', (req, res) => {
  db.prepare('UPDATE habits SET active = 0 WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// PATCH /api/habits/:id
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const habit = db.prepare('SELECT * FROM habits WHERE id = ?').get(id);
  if (!habit) return res.status(404).json({ error: 'Not found' });

  const { name, category, xp } = req.body;
  db.prepare('UPDATE habits SET name=?, category=?, xp=? WHERE id=?')
    .run(name ?? habit.name, category ?? habit.category, xp ?? habit.xp, id);

  res.json(db.prepare('SELECT * FROM habits WHERE id = ?').get(id));
});

export default router;
