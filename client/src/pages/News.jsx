import { useState, useEffect, useCallback } from 'react';
import { api } from '../api.js';

const REFRESH_MS = 30 * 60 * 1000; // 30 minutes

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr);
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 60)   return `${mins}m ago`;
  if (hours < 24)  return `${hours}h ago`;
  return `${days}d ago`;
}

function ArticleCard({ article }) {
  return (
    <a href={article.url} target="_blank" rel="noopener noreferrer" className="article-card" style={{ display: 'block' }}>
      <div className="article-title">{article.title}</div>
      {article.description && (
        <div className="text-muted text-sm" style={{ marginBottom: 6, lineHeight: 1.4 }}>
          {article.description.slice(0, 120)}{article.description.length > 120 ? '…' : ''}
        </div>
      )}
      <div className="article-meta">
        <span style={{ fontWeight: 700, color: 'var(--lavender)' }}>{article.source}</span>
        {' · '}
        {timeAgo(article.publishedAt)}
      </div>
    </a>
  );
}

function NewsColumn({ title, articles, loading, error, color }) {
  return (
    <div>
      <div className="section-header" style={{ marginBottom: 14 }}>
        <div className="section-title" style={{ color }}>{title}</div>
        {loading && <span className="text-muted text-sm">Refreshing…</span>}
      </div>
      {error && (
        <div className="card" style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: 10 }}>
          ⚠️ {error}
        </div>
      )}
      {!loading && articles.length === 0 && !error && (
        <div className="empty-state">No articles found</div>
      )}
      <div className="stack">
        {articles.map((a, i) => <ArticleCard key={i} article={a} />)}
      </div>
    </div>
  );
}

export default function News() {
  const [world, setWorld] = useState({ articles: [], loading: false, error: null });
  const [ai,    setAI]    = useState({ articles: [], loading: false, error: null });

  const fetchWorld = useCallback(async () => {
    setWorld(s => ({ ...s, loading: true, error: null }));
    try {
      const data = await api.getWorldNews();
      setWorld({ articles: data.articles || [], loading: false, error: data.error || null });
    } catch (e) {
      setWorld(s => ({ ...s, loading: false, error: e.message }));
    }
  }, []);

  const fetchAI = useCallback(async () => {
    setAI(s => ({ ...s, loading: true, error: null }));
    try {
      const data = await api.getAINews();
      setAI({ articles: data.articles || [], loading: false, error: data.error || null });
    } catch (e) {
      setAI(s => ({ ...s, loading: false, error: e.message }));
    }
  }, []);

  useEffect(() => {
    fetchWorld();
    fetchAI();
    const interval = setInterval(() => { fetchWorld(); fetchAI(); }, REFRESH_MS);
    return () => clearInterval(interval);
  }, [fetchWorld, fetchAI]);

  const refresh = () => { fetchWorld(); fetchAI(); };

  return (
    <div className="page-content">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h2 className="page-title" style={{ marginBottom: 0 }}>News & AI 📰</h2>
        <button className="btn btn-secondary btn-sm" onClick={refresh}>
          🔄 Refresh
        </button>
      </div>

      <div className="news-grid">
        <NewsColumn
          title="🌍 World news"
          articles={world.articles}
          loading={world.loading}
          error={world.error}
          color="var(--sky)"
        />
        <NewsColumn
          title="🤖 AI & tech"
          articles={ai.articles}
          loading={ai.loading}
          error={ai.error}
          color="var(--lavender)"
        />
      </div>
    </div>
  );
}
