import { Router } from 'express';

const router = Router();

const NEWS_API_KEY = process.env.NEWS_API_KEY;

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res.json();
}

// GET /api/news/world — top headlines via NewsAPI
router.get('/world', async (req, res) => {
  if (!NEWS_API_KEY || NEWS_API_KEY === 'your_newsapi_key_here') {
    return res.json({ articles: [], error: 'NewsAPI key not configured. Add NEWS_API_KEY to .env' });
  }
  try {
    const url = `https://newsapi.org/v2/top-headlines?language=en&pageSize=20&apiKey=${NEWS_API_KEY}`;
    const data = await fetchJSON(url);
    const articles = (data.articles || []).map(a => ({
      title: a.title,
      source: a.source?.name ?? 'Unknown',
      url: a.url,
      publishedAt: a.publishedAt,
      description: a.description,
    }));
    res.json({ articles });
  } catch (e) {
    res.status(500).json({ articles: [], error: e.message });
  }
});

// GET /api/news/ai — AI/tech news from HN Algolia + TechCrunch
router.get('/ai', async (req, res) => {
  try {
    const articles = [];

    // Hacker News Algolia: search for AI/ML stories
    const hnUrl = `https://hn.algolia.com/api/v1/search?query=AI+machine+learning+LLM&tags=story&hitsPerPage=15&numericFilters=points>5`;
    const hn = await fetchJSON(hnUrl);
    for (const hit of hn.hits || []) {
      if (hit.title && (hit.url || hit.objectID)) {
        articles.push({
          title: hit.title,
          source: 'Hacker News',
          url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
          publishedAt: hit.created_at,
          description: null,
        });
      }
    }

    // NewsAPI for AI/tech (if key present)
    if (NEWS_API_KEY && NEWS_API_KEY !== 'your_newsapi_key_here') {
      try {
        const techUrl = `https://newsapi.org/v2/everything?q=artificial+intelligence+OR+LLM+OR+"machine+learning"&language=en&sortBy=publishedAt&pageSize=10&apiKey=${NEWS_API_KEY}`;
        const techData = await fetchJSON(techUrl);
        for (const a of techData.articles || []) {
          articles.push({
            title: a.title,
            source: a.source?.name ?? 'Unknown',
            url: a.url,
            publishedAt: a.publishedAt,
            description: a.description,
          });
        }
      } catch (_) { /* graceful degradation */ }
    }

    // Sort by date
    articles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    res.json({ articles: articles.slice(0, 25) });
  } catch (e) {
    res.status(500).json({ articles: [], error: e.message });
  }
});

export default router;
