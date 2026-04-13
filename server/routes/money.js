import { Router } from 'express';
import db from '../db.js';

const router = Router();

// GET /api/money
router.get('/', (req, res) => {
  const transactions = db.prepare('SELECT * FROM transactions ORDER BY logged_at DESC').all();
  const balance = transactions.reduce((acc, t) => {
    return t.type === 'income' ? acc + t.amount : acc - t.amount;
  }, 0);
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
  res.json({ transactions, balance, totalIncome, totalExpenses });
});

// POST /api/money
router.post('/', (req, res) => {
  const { description, amount, type, category = 'general' } = req.body;
  if (!description || !amount || !type) return res.status(400).json({ error: 'description, amount, type required' });
  if (!['income', 'expense'].includes(type)) return res.status(400).json({ error: 'type must be income or expense' });

  const result = db.prepare(
    'INSERT INTO transactions (description, amount, type, category) VALUES (?, ?, ?, ?)'
  ).run(description, Math.abs(parseFloat(amount)), type, category);

  res.status(201).json(db.prepare('SELECT * FROM transactions WHERE id = ?').get(result.lastInsertRowid));
});

// DELETE /api/money/:id
router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM transactions WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;
