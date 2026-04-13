import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cron from 'node-cron';
import { fileURLToPath } from 'url';
import path from 'path';

import userRouter from './routes/user.js';
import todosRouter from './routes/todos.js';
import habitsRouter from './routes/habits.js';
import goalsRouter from './routes/goals.js';
import applicationsRouter from './routes/applications.js';
import healthRouter from './routes/health.js';
import moneyRouter from './routes/money.js';
import newsRouter from './routes/news.js';
import internshipsRouter, { searchAdzuna, searchHNHiring, processNewJobs } from './routes/internships.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────
app.use('/api/user', userRouter);
app.use('/api/todos', todosRouter);
app.use('/api/habits', habitsRouter);
app.use('/api/goals', goalsRouter);
app.use('/api/applications', applicationsRouter);
app.use('/api/health', healthRouter);
app.use('/api/money', moneyRouter);
app.use('/api/news', newsRouter);
app.use('/api/internships', internshipsRouter);

// Health check
app.get('/api/ping', (_, res) => res.json({ ok: true, ts: Date.now() }));

// ── Cron: poll internships every 6 hours ─────────────────────────────────
cron.schedule('0 */6 * * *', async () => {
  console.log('[cron] Polling internships...');
  const queries = ['intern Barcelona', 'data analyst intern Barcelona', 'finance intern Barcelona'];
  const allJobs = [];
  for (const q of queries) {
    const [adzuna, hn] = await Promise.all([searchAdzuna(q), searchHNHiring(q)]);
    allJobs.push(...adzuna, ...hn);
  }
  const newJobs = processNewJobs(allJobs);
  console.log(`[cron] Found ${allJobs.length} jobs, ${newJobs.length} new`);
});

app.listen(PORT, () => {
  console.log(`🚀 Anouk's Life HQ backend running on http://localhost:${PORT}`);
});
