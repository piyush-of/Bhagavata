import React, { useEffect, useState, useContext } from 'react';
import { IlluminatedInsight } from '../components/ui/IlluminatedInsight';
import { Card } from '../components/ui/Card';
import { LoadingState, ErrorState } from '../components/ui/StateViews';
import { ThemeToggle } from '../components/ThemeToggle';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles, Clock, LogOut, Bookmark, UserCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { shlokasApi } from '../api/shlokas';
import './pages.css';

export const Home = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const [daily, setDaily] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error | empty

  const loadDaily = () => {
    setStatus('loading');
    shlokasApi
      .daily()
      .then((data) => {
        setDaily(data);
        setStatus('ready');
      })
      .catch((err) => {
        setStatus(err.status === 404 ? 'empty' : 'error');
      });
  };

  useEffect(() => {
    loadDaily();
  }, []);

  return (
    <div className="page-container dashboard-page">
      <header className="glass-panel floating-nav">
        <h3 className="title-sm">Bhagavata</h3>
        <nav className="nav-links">
          <span className="label-md active">Home</span>
          <span className="label-md" onClick={() => navigate('/library')} style={{ cursor: 'pointer' }}>
            Library
          </span>
          <span className="label-md" onClick={() => navigate('/timer')} style={{ cursor: 'pointer' }}>
            Timer
          </span>
          <span className="label-md" onClick={() => navigate('/bookmarks')} style={{ cursor: 'pointer' }}>
            Bookmarks
          </span>
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <ThemeToggle />
          <button
            onClick={() => navigate('/profile')}
            aria-label="Profile"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)' }}
          >
            <UserCircle size={20} />
          </button>
          <button
            onClick={logout}
            aria-label="Sign out"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: 'var(--color-primary)',
            }}
          >
            <LogOut size={16} /> <span className="label-md">Sign Out</span>
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
          <p className="body-sm greeting">Morning Reflection, {user?.name || 'Seeker'}</p>
          <h1 className="display-md">Find your center today.</h1>

          {status === 'loading' && <LoadingState label="Loading today's wisdom..." />}
          {status === 'error' && <ErrorState message="Couldn't load today's verse." onRetry={loadDaily} />}
          {status === 'empty' && (
            <ErrorState message="No verses yet — run the backend seed script to load the Gita dataset." />
          )}
          {status === 'ready' && daily && (
            <IlluminatedInsight quote={daily.translation} author={`Bhagavad Gita ${daily.chapter}.${daily.verseNumber}`} />
          )}
        </motion.section>

        <section className="features-grid">
          <Card hoverable className="feature-card" onClick={() => navigate('/library')} style={{ cursor: 'pointer' }}>
            <BookOpen className="feature-icon" size={24} />
            <h4 className="title-sm">Verse Library</h4>
            <p className="body-sm">700 verses, 18 chapters</p>
          </Card>

          <Card hoverable className="feature-card" onClick={() => navigate('/timer')} style={{ cursor: 'pointer' }}>
            <Clock className="feature-icon" size={24} />
            <h4 className="title-sm">Meditation Timer</h4>
            <p className="body-sm">Cultivate stillness</p>
          </Card>

          <Card hoverable className="feature-card" onClick={() => navigate('/bookmarks')} style={{ cursor: 'pointer' }}>
            <Bookmark className="feature-icon" size={24} />
            <h4 className="title-sm">Bookmarks</h4>
            <p className="body-sm">Verses you&apos;ve saved</p>
          </Card>

          <Card hoverable className="feature-card">
            <Sparkles className="feature-icon" size={24} />
            <h4 className="title-sm">Mental Wellness</h4>
            <p className="body-sm">Guided readings</p>
          </Card>
        </section>
      </main>
    </div>
  );
};
