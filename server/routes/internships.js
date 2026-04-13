import { Router } from 'express';
import db from '../db.js';

const router = Router();

const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID;
const ADZUNA_APP_KEY = process.env.ADZUNA_APP_KEY;

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// Search Adzuna for internships
async function searchAdzuna(query) {
  if (!ADZUNA_APP_ID || ADZUNA_APP_ID === 'your_adzuna_app_id_here') return [];
  try {
    const encoded = encodeURIComponent(query);
    const url = `https://api.adzuna.com/v1/api/jobs/es/search/1?app_id=${ADZUNA_APP_ID}&app_key=${ADZUNA_APP_KEY}&results_per_page=20&what=${encoded}&where=Barcelona&content-type=application/json`;
    const data = await fetchJSON(url);
    return (data.results || []).map(job => ({
      externalId: `adzuna-${job.id}`,
      title: job.title,
      company: job.company?.display_name ?? 'Unknown',
      url: job.redirect_url,
      source: 'adzuna',
      postedAt: job.created,
    }));
  } catch (e) {
    console.error('Adzuna error:', e.message);
    return [];
  }
}

// Search HN Who's Hiring thread for internships
async function searchHNHiring(query = 'intern') {
  try {
    // Find current month's "Who is hiring?" thread
    const searchUrl = `https://hn.algolia.com/api/v1/search?query=Who+is+hiring&tags=story,ask_hn&hitsPerPage=1`;
    const threads = await fetchJSON(searchUrl);
    const thread = threads.hits?.[0];
    if (!thread) return [];

    // Search comments in that thread
    const commentsUrl = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=comment,story_${thread.objectID}&hitsPerPage=30`;
    const comments = await fetchJSON(commentsUrl);

    const results = [];
    for (const hit of comments.hits || []) {
      const text = hit.comment_text || '';
      const lc = text.toLowerCase();
      if (!(lc.includes('intern') && (lc.includes('barcelona') || lc.includes('remote')))) continue;

      // Try to extract company from first line
      const firstLine = text.replace(/<[^>]+>/g, '').split('\n')[0].trim();
      results.push({
        externalId: `hn-${hit.objectID}`,
        title: firstLine.slice(0, 100) || 'Internship',
        company: firstLine.slice(0, 50) || 'Unknown',
        url: `https://news.ycombinator.com/item?id=${hit.objectID}`,
        source: 'hackernews',
        postedAt: hit.created_at,
      });
    }
    return results;
  } catch (e) {
    console.error('HN error:', e.message);
    return [];
  }
}

// Store new jobs & optionally create todos
function processNewJobs(jobs) {
  const newJobs = [];
  for (const job of jobs) {
    const exists = db.prepare('SELECT id FROM seen_jobs WHERE external_id = ?').get(job.externalId);
    if (!exists) {
      db.prepare(
        'INSERT INTO seen_jobs (external_id, title, company, url, source, posted_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(job.externalId, job.title, job.company, job.url, job.source, job.postedAt);

      // Auto-create todo
      db.prepare(
        'INSERT INTO todos (text, category, priority, xp, url, detail) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(
        `Apply: ${job.title} at ${job.company}`,
        'career',
        'urgent',
        15,
        job.url,
        `Found via ${job.source} | Posted: ${job.postedAt ?? 'unknown'}`
      );

      newJobs.push(job);
    }
  }
  return newJobs;
}

// GET /api/internships — all seen jobs
router.get('/', (req, res) => {
  const jobs = db.prepare('SELECT * FROM seen_jobs ORDER BY added_at DESC').all();
  res.json(jobs);
});

// POST /api/internships/search — manual trigger
router.post('/search', async (req, res) => {
  const { query } = req.body;
  const searches = query
    ? [query]
    : ['intern Barcelona', 'data analyst intern Barcelona', 'finance intern Barcelona'];

  const allJobs = [];
  for (const q of searches) {
    const [adzuna, hn] = await Promise.all([searchAdzuna(q), searchHNHiring(q)]);
    allJobs.push(...adzuna, ...hn);
  }

  const newJobs = processNewJobs(allJobs);
  res.json({ found: allJobs.length, newJobs: newJobs.length, jobs: allJobs });
});

// POST /api/internships/:id/add-todo — manually add a seen job to todos
router.post('/:id/add-todo', (req, res) => {
  const job = db.prepare('SELECT * FROM seen_jobs WHERE id = ?').get(req.params.id);
  if (!job) return res.status(404).json({ error: 'Not found' });

  const existing = db.prepare("SELECT id FROM todos WHERE url = ? AND text LIKE 'Apply:%'").get(job.url);
  if (existing) return res.json({ ok: true, alreadyExists: true });

  const result = db.prepare(
    'INSERT INTO todos (text, category, priority, xp, url, detail) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(
    `Apply: ${job.title} at ${job.company}`,
    'career', 'urgent', 15, job.url,
    `Manually added from Internship Radar | Source: ${job.source}`
  );

  res.status(201).json(db.prepare('SELECT * FROM todos WHERE id = ?').get(result.lastInsertRowid));
});

export { searchAdzuna, searchHNHiring, processNewJobs };
export default router;
