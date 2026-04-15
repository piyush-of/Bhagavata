import React, { useEffect, useState, useContext } from 'react';
import { IlluminatedInsight } from '../components/ui/IlluminatedInsight';
import { Card } from '../components/ui/Card';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles, Clock, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './pages.css';

export const Home = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  
  const [dailyQuote, setDailyQuote] = useState({
    quote: "Loading wisdom...",
    author: ""
  });

  useEffect(() => {
    fetch('http://localhost:5000/api/shlokas/daily')
      .then(res => res.json())
      .then(data => {
        if (data && data.verse) {
          setDailyQuote({
            quote: data.translation,
            author: `Bhagavad Gita ${data.chapter}.${data.verseNumber}`
          });
        }
      })
      .catch(err => console.error("Could not fetch daily shloka", err));
  }, []);

  return (
    <div className="page-container dashboard-page">
      {/* Floating Header */}
      <header className="glass-panel floating-nav">
        <h3 className="title-sm">Bhagavata</h3>
        <nav className="nav-links">
          <span className="label-md active">Home</span>
          <span className="label-md" onClick={() => navigate('/library')} style={{cursor: 'pointer'}}>Library</span>
          <span className="label-md" onClick={() => navigate('/timer')} style={{cursor: 'pointer'}}>Timer</span>
        </nav>
        <button onClick={logout} style={{background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)'}}>
          <LogOut size={16} /><span className="label-md">Sign Out</span>
        </button>
      </header>
      
      <main className="dashboard-content">
        <motion.section 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <p className="body-sm greeting">Morning Reflection, {user?.name || 'Seeker'}</p>
          <h1 className="display-md">Find your center today.</h1>
          
          <IlluminatedInsight 
            quote={dailyQuote.quote}
            author={dailyQuote.author}
          />
        </motion.section>
        
        <section className="features-grid">
          <Card hoverable className="feature-card" onClick={() => navigate('/library')} style={{cursor: 'pointer'}}>
            <BookOpen className="feature-icon" size={24} />
            <h4 className="title-sm">Daily Shlokas</h4>
            <p className="body-sm">Read and reflect</p>
          </Card>
          
          <Card hoverable className="feature-card" onClick={() => navigate('/timer')} style={{cursor: 'pointer'}}>
            <Clock className="feature-icon" size={24} />
            <h4 className="title-sm">Meditation Timer</h4>
            <p className="body-sm">Cultivate stillness</p>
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
