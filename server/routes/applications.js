import { Router } from 'express';
import db from '../db.js';

const router = Router();

const VALID_STATUSES = ['applied', 'cold sent', 'interview', 'offer', 'rejected'];

// GET /api/applications
router.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM applications ORDER BY applied_at DESC').all());
});

// POST /api/applications
router.post('/', (req, res) => {
  const { company, role, status = 'applied', notes = '' } = req.body;
  if (!company || !role) return res.status(400).json({ error: 'company and role required' });
  if (!VALID_STATUSES.includes(status)) return res.status(400).json({ error: 'invalid status' });

  const result = db.prepare(
    'INSERT INTO applications (company, role, status, notes) VALUES (?, ?, ?, ?)'
  ).run(company, role, status, notes);

  res.status(201).json(db.prepare('SELECT * FROM applications WHERE id = ?').get(result.lastInsertRowid));
});

// PATCH /api/applications/:id
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const app = db.prepare('SELECT * FROM applications WHERE id = ?').get(id);
  if (!app) return res.status(404).json({ error: 'Not found' });

  const { company, role, status, notes } = req.body;
  const newStatus = status ?? app.status;
  if (status && !VALID_STATUSES.includes(status)) return res.status(400).json({ error: 'invalid status' });

  const prevStatus = app.status;
  db.prepare(`UPDATE applications SET company=?, role=?, status=?, notes=?, updated_at=datetime('now') WHERE id=?`)
    .run(company ?? app.company, role ?? app.role, newStatus, notes ?? app.notes, id);

  // XP triggers
  let xpGained = 0;
  let xpReason = '';
  if (prevStatus !== 'interview' && newStatus === 'interview') { xpGained = 30; xpReason = 'Got an interview!'; }
  if (prevStatus !== 'offer' && newStatus === 'offer') { xpGained = 100; xpReason = 'Received a job offer!'; }

  res.json({
    application: db.prepare('SELECT * FROM applications WHERE id = ?').get(id),
    xpGained,
    xpReason,
  });
});

// DELETE /api/applications/:id
router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM applications WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'Not found' });
  res.json({ ok: true });
});

export default router;
