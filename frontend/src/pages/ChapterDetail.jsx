import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { LoadingState, ErrorState } from '../components/ui/StateViews';
import { NavHeader } from '../components/NavHeader';
import { shlokasApi } from '../api/shlokas';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import './pages.css';

export const ChapterDetail = () => {
  const { num } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const toast = useContext(ToastContext);

  const [chapter, setChapter] = useState(null);
  const [verses, setVerses] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [status, setStatus] = useState('loading');
  const [bookmarked, setBookmarked] = useState({});

  const load = (p = 1) => {
    setStatus('loading');
    shlokasApi
      .chapter(num, p, 10)
      .then((data) => {
        setChapter(data.chapter);
        setVerses(data.verses);
        setPage(data.page);
        setTotalPages(data.totalPages);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  };

  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [num]);

  const toggleBookmark = async (verse) => {
    if (!user) {
      toast.info('Sign in to save verses.');
      return;
    }
    try {
      const res = await shlokasApi.toggleBookmark(verse._id);
      setBookmarked((prev) => ({ ...prev, [verse._id]: res.bookmarked }));
      toast.success(res.bookmarked ? 'Verse saved to bookmarks' : 'Removed from bookmarks');
    } catch {
      toast.error('Could not update bookmark.');
    }
  };

  return (
    <div className="page-container dashboard-page">
      <NavHeader active="library" />
      <main className="dashboard-content">
        <button className="btn btn-tertiary" onClick={() => navigate('/library')} style={{ marginBottom: '1rem' }}>
          ← All chapters
        </button>

        {status === 'loading' && <LoadingState label="Loading verses..." />}
        {status === 'error' && <ErrorState message="Couldn't load this chapter." onRetry={() => load(page)} />}

        {status === 'ready' && chapter && (
          <>
            <h1 className="display-md">
              Chapter {chapter.chapterNumber}: {chapter.title}
            </h1>
            <p className="body-lg subtitle">{chapter.summary}</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '2rem' }}>
              {verses.map((verse) => (
                <Card key={verse._id} className="verse-card">
                  <p className="body-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
                    Verse {verse.verseNumber}
                  </p>
                  <p className="verse-sanskrit">{verse.sanskrit}</p>
                  {verse.transliteration && <p className="verse-transliteration">{verse.transliteration}</p>}
                  <p className="body-md">{verse.translation}</p>
                  <div className="verse-actions">
                    <button
                      className={`bookmark-btn${bookmarked[verse._id] ? ' active' : ''}`}
                      onClick={() => toggleBookmark(verse)}
                      aria-label={bookmarked[verse._id] ? 'Remove bookmark' : 'Save bookmark'}
                    >
                      {bookmarked[verse._id] ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                    </button>
                  </div>
                </Card>
              ))}
            </div>

            <div className="pagination">
              <Button variant="tertiary" disabled={page <= 1} onClick={() => load(page - 1)}>
                Previous
              </Button>
              <span className="body-sm">
                Page {page} of {totalPages}
              </span>
              <Button variant="tertiary" disabled={page >= totalPages} onClick={() => load(page + 1)}>
                Next
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};
