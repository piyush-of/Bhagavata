import React, { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/StateViews';
import { useNavigate } from 'react-router-dom';
import { shlokasApi } from '../api/shlokas';
import { NavHeader } from '../components/NavHeader';
import './pages.css';

// The chapter library — browse all 18 chapters, or search verses directly.
export const DailyShlokas = () => {
  const navigate = useNavigate();
  const [chapters, setChapters] = useState([]);
  const [status, setStatus] = useState('loading');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [searchStatus, setSearchStatus] = useState('idle');

  const loadChapters = () => {
    setStatus('loading');
    shlokasApi
      .chapters()
      .then((data) => {
        setChapters(data);
        setStatus(data.length ? 'ready' : 'empty');
      })
      .catch(() => setStatus('error'));
  };

  useEffect(() => {
    loadChapters();
  }, []);

  const runSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) {
      setResults(null);
      return;
    }
    setSearchStatus('loading');
    shlokasApi
      .list({ q: query.trim(), limit: 20 })
      .then((data) => {
        setResults(data.items);
        setSearchStatus('ready');
      })
      .catch(() => setSearchStatus('error'));
  };

  return (
    <div className="page-container dashboard-page">
      <NavHeader active="library" />

      <main className="dashboard-content">
        <h1 className="display-md">The 18 Chapters</h1>
        <p className="body-lg subtitle">Explore the teachings of the Bhagavad Gita.</p>

        <form className="search-bar" onSubmit={runSearch} role="search">
          <input
            type="search"
            aria-label="Search verses"
            placeholder="Search verses (e.g. soul, duty, fear)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary">
            Search
          </button>
        </form>

        {results !== null && (
          <section style={{ marginBottom: '2rem' }}>
            {searchStatus === 'loading' && <LoadingState label="Searching..." />}
            {searchStatus === 'error' && <ErrorState message="Search failed." />}
            {searchStatus === 'ready' && results.length === 0 && <EmptyState message={`No verses match "${query}".`} />}
            {searchStatus === 'ready' && results.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {results.map((verse) => (
                  <Card
                    key={verse._id}
                    hoverable
                    className="chapter-card"
                    onClick={() => navigate(`/library/${verse.chapter}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <h4 className="title-sm" style={{ color: 'var(--color-primary)' }}>
                      Chapter {verse.chapter}, Verse {verse.verseNumber}
                    </h4>
                    <p className="body-md" style={{ marginTop: '0.5rem' }}>
                      {verse.translation}
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </section>
        )}

        {status === 'loading' && <LoadingState label="Loading divine wisdom..." />}
        {status === 'error' && <ErrorState message="Couldn't load chapters." onRetry={loadChapters} />}
        {status === 'empty' && <EmptyState message="No chapters yet — run the backend seed script." />}
        {status === 'ready' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '1rem' }}>
            {chapters.map((chapter) => (
              <Card
                hoverable
                key={chapter._id}
                className="chapter-card"
                onClick={() => navigate(`/library/${chapter.chapterNumber}`)}
                style={{ cursor: 'pointer' }}
              >
                <h4 className="title-sm" style={{ color: 'var(--color-primary)' }}>
                  Chapter {chapter.chapterNumber}: {chapter.title}
                </h4>
                <p className="body-md" style={{ marginTop: '0.5rem' }}>
                  {chapter.summary}
                </p>
                <p className="body-sm" style={{ marginTop: '0.5rem', color: 'var(--color-on-surface-variant)' }}>
                  {chapter.verseCount} verses
                </p>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
