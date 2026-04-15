import React, { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import './pages.css';

export const DailyShlokas = () => {
  const navigate = useNavigate();
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/shlokas/chapters')
      .then(res => res.json())
      .then(data => {
        setChapters(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching chapters", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="page-container dashboard-page">
      <header className="glass-panel floating-nav">
        <h3 className="title-sm">Bhagavata</h3>
        <nav className="nav-links">
          <span className="label-md" onClick={() => navigate('/home')} style={{cursor: 'pointer'}}>Home</span>
          <span className="label-md active">Library</span>
          <span className="label-md" onClick={() => navigate('/timer')} style={{cursor: 'pointer'}}>Timer</span>
        </nav>
      </header>

      <main className="dashboard-content">
        <h1 className="display-md">The 18 Chapters</h1>
        <p className="body-lg subtitle">Explore the teachings of the Bhagavad Gita.</p>

        {loading ? (
            <p>Loading divine wisdom...</p>
        ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '2rem' }}>
            {chapters.map((chapter) => (
                <Card hoverable key={chapter._id} className="chapter-card">
                <h4 className="title-sm" style={{ color: 'var(--color-primary)' }}>
                  {chapter.title}
                </h4>
                <p className="body-md" style={{ marginTop: '0.5rem' }}>
                  {chapter.summary}
                </p>
                </Card>
            ))}
            </div>
        )}
      </main>
    </div>
  );
};
