import React, { useEffect, useState, useContext } from 'react';
import { Card } from '../components/ui/Card';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/StateViews';
import { NavHeader } from '../components/NavHeader';
import { shlokasApi } from '../api/shlokas';
import { ToastContext } from '../context/ToastContext';
import { BookmarkCheck } from 'lucide-react';
import './pages.css';

export const Bookmarks = () => {
  const toast = useContext(ToastContext);
  const [verses, setVerses] = useState([]);
  const [status, setStatus] = useState('loading');

  const load = () => {
    setStatus('loading');
    shlokasApi
      .bookmarks()
      .then((data) => {
        setVerses(data);
        setStatus(data.length ? 'ready' : 'empty');
      })
      .catch(() => setStatus('error'));
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (verse) => {
    try {
      await shlokasApi.toggleBookmark(verse._id);
      setVerses((prev) => prev.filter((v) => v._id !== verse._id));
      toast.success('Removed from bookmarks');
    } catch {
      toast.error('Could not remove bookmark.');
    }
  };

  return (
    <div className="page-container dashboard-page">
      <NavHeader active="bookmarks" />
      <main className="dashboard-content">
        <h1 className="display-md">Your Bookmarks</h1>
        <p className="body-lg subtitle">Verses you&apos;ve saved for reflection.</p>

        {status === 'loading' && <LoadingState label="Loading your bookmarks..." />}
        {status === 'error' && <ErrorState message="Couldn't load bookmarks." onRetry={load} />}
        {status === 'empty' && <EmptyState message="No bookmarks yet — save a verse from the library." />}

        {status === 'ready' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '2rem' }}>
            {verses.map((verse) => (
              <Card key={verse._id} className="verse-card">
                <p className="body-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
                  Chapter {verse.chapter}, Verse {verse.verseNumber}
                </p>
                <p className="verse-sanskrit">{verse.sanskrit}</p>
                <p className="body-md">{verse.translation}</p>
                <div className="verse-actions">
                  <button className="bookmark-btn active" onClick={() => remove(verse)} aria-label="Remove bookmark">
                    <BookmarkCheck size={20} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
