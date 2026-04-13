import { useState, useEffect } from 'react';
import { api } from '../api.js';
import toast from 'react-hot-toast';

function timeAgo(dateStr) {
  if (!dateStr) return 'unknown date';
  const diff = Date.now() - new Date(dateStr);
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}

const SOURCE_LABEL = { adzuna: 'Adzuna', hackernews: 'Hacker News' };
const SOURCE_COLOR = { adzuna: 'var(--peach)', hackernews: 'var(--yellow)' };

export default function Internships() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState(null);

  const load = () => api.getJobs().then(setJobs).catch(() => {});
  useEffect(() => { load(); }, []);

  const search = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSearchResult(null);
    try {
      const res = await api.searchJobs(searchQuery || null);
      setSearchResult(res);
      load();
      if (res.newJobs > 0) {
        toast.success(`Found ${res.newJobs} new internship${res.newJobs !== 1 ? 's' : ''}! Added to to-do list.`, { icon: '🔍', duration: 4000 });
      } else {
        toast(`Searched — ${res.found} found, no new ones.`, { icon: '🔍' });
      }
    } catch (e) {
      toast.error('Search failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async (job) => {
    try {
      const res = await api.addJobTodo(job.id);
      if (res.alreadyExists) {
        toast('Already in your to-do list!', { icon: '📋' });
      } else {
        toast.success('Added to to-do list!', { icon: '📋' });
      }
    } catch (e) {
      toast.error('Failed: ' + e.message);
    }
  };

  return (
    <div className="page-content">
      <h2 className="page-title">Internship radar 🔍</h2>
      <p className="text-muted text-sm mb-16">
        Automatically scans Adzuna and Hacker News for internships in Barcelona. New postings are added to your to-do list automatically every 6 hours.
      </p>

      {/* Search bar */}
      <div className="card mb-16">
        <div className="section-title" style={{ marginBottom: 14 }}>Manual search</div>
        <form onSubmit={search}>
          <div className="form-row">
            <div className="form-group" style={{ flex: 1 }}>
              <label>Search query</label>
              <input
                className="input"
                placeholder='e.g. "marketing intern Barcelona" (leave blank for default searches)'
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="btn btn-primary btn-sm" type="submit" disabled={loading}>
              {loading ? 'Searching…' : '🔍 Search'}
            </button>
          </div>
        </form>
        {searchResult && (
          <div style={{ marginTop: 10, color: 'var(--muted)', fontSize: '0.85rem', fontWeight: 600 }}>
            Found {searchResult.found} results — {searchResult.newJobs} new (added to to-do list)
          </div>
        )}
      </div>

      {/* Jobs list */}
      <div className="section-header">
        <div className="section-title">All found internships ({jobs.length})</div>
      </div>

      {jobs.length === 0
        ? (
          <div className="empty-state">
            <div style={{ fontSize: '2rem', marginBottom: 10 }}>🔍</div>
            No internships found yet. Run a search to get started!
            <div className="text-sm mt-8">
              Make sure your Adzuna API keys are configured in .env
            </div>
          </div>
        )
        : (
          <div className="stack mt-8">
            {jobs.map(job => (
              <div key={job.id} className="job-card">
                <div style={{ fontSize: '1.5rem' }}>💼</div>
                <div className="job-info">
                  <div className="job-title">{job.title}</div>
                  <div className="job-company">{job.company}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 4, alignItems: 'center' }}>
                    <span className="pill" style={{
                      background: `${SOURCE_COLOR[job.source]}22`,
                      color: SOURCE_COLOR[job.source],
                    }}>
                      {SOURCE_LABEL[job.source] || job.source}
                    </span>
                    <span className="text-muted text-sm">{timeAgo(job.posted_at)}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <a
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    🔗 View
                  </a>
                  <button className="btn btn-primary btn-sm" onClick={() => addTodo(job)}>
                    + To-do
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  );
}
