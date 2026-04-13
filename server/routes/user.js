import { Router } from 'express';
import db from '../db.js';

const router = Router();

// GET /api/user — get full user state
router.get('/', (req, res) => {
  const state = db.prepare('SELECT * FROM user_state WHERE id = 1').get();

  // Check/update streak
  const today = new Date().toISOString().slice(0, 10);
  if (state.last_active) {
    const last = new Date(state.last_active);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yDate = yesterday.toISOString().slice(0, 10);

    if (state.last_active === today) {
      // Same day, streak unchanged
    } else if (state.last_active === yDate) {
      // Consecutive day — bump streak
      db.prepare('UPDATE user_state SET streak = streak + 1, last_active = ? WHERE id = 1').run(today);
    } else {
      // Streak broken
      db.prepare('UPDATE user_state SET streak = 1, last_active = ? WHERE id = 1').run(today);
    }
  } else {
    db.prepare('UPDATE user_state SET last_active = ? WHERE id = 1').run(today);
  }

  const updated = db.prepare('SELECT * FROM user_state WHERE id = 1').get();
  res.json(updated);
});

// PATCH /api/user/xp — award XP
router.patch('/xp', (req, res) => {
  const { amount, reason } = req.body;
  if (!amount || !reason) return res.status(400).json({ error: 'amount and reason required' });

  db.prepare('UPDATE user_state SET xp = xp + ? WHERE id = 1').run(amount);
  db.prepare('INSERT INTO xp_log (amount, reason) VALUES (?, ?)').run(amount, reason);

  // Check level up
  const state = db.prepare('SELECT xp, level FROM user_state WHERE id = 1').get();
  const newLevel = Math.floor(state.xp / 100) + 1;
  if (newLevel > state.level) {
    db.prepare('UPDATE user_state SET level = ? WHERE id = 1').run(newLevel);
  }

  const updated = db.prepare('SELECT * FROM user_state WHERE id = 1').get();
  res.json({ ...updated, xpGained: amount, reason });
});

// PATCH /api/user/focus — update daily focus text
router.patch('/focus', (req, res) => {
  const { focus } = req.body;
  db.prepare('UPDATE user_state SET daily_focus = ? WHERE id = 1').run(focus ?? '');
  res.json({ ok: true });
});

// GET /api/user/xp-log — recent XP history
router.get('/xp-log', (req, res) => {
  const logs = db.prepare('SELECT * FROM xp_log ORDER BY earned_at DESC LIMIT 50').all();
  res.json(logs);
});

export default router;
