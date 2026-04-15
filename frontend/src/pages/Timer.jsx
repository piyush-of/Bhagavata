import React, { useState, useEffect, useContext } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './pages.css';

export const Timer = () => {
  const navigate = useNavigate();
  const { token, logout } = useContext(AuthContext);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  
  const [selectedDuration, setSelectedDuration] = useState(5); // For API logging duration sum

  useEffect(() => {
    let interval = null;
    if (isActive && (minutes > 0 || seconds > 0)) {
      interval = setInterval(() => {
        if (seconds === 0) {
          setMinutes(minutes - 1);
          setSeconds(59);
        } else {
          setSeconds(seconds - 1);
        }
      }, 1000);
    } else if (isActive && minutes === 0 && seconds === 0) {
      clearInterval(interval);
      setIsActive(false);
      handleFinish();
    }
    return () => clearInterval(interval);
  }, [isActive, minutes, seconds]);

  const handleFinish = async () => {
    setIsFinished(true);
    // Log the meditation
    try {
      await fetch('http://localhost:5000/api/meditations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-auth-token': token
        },
        body: JSON.stringify({ durationMinutes: selectedDuration, notes: 'Meditation Session' })
      });
    } catch (err) {
      console.error('Failed to log meditation:', err);
    }
  };

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setMinutes(selectedDuration);
    setSeconds(0);
    setIsFinished(false);
  };
  
  const setDuration = (mins) => {
    if (!isActive) {
      setSelectedDuration(mins);
      setMinutes(mins);
      setSeconds(0);
    }
  };

  return (
    <div className="page-container dashboard-page">
      <header className="glass-panel floating-nav">
        <h3 className="title-sm">Bhagavata</h3>
        <nav className="nav-links">
          <span className="label-md" onClick={() => navigate('/home')} style={{cursor: 'pointer'}}>Home</span>
          <span className="label-md" onClick={() => navigate('/library')} style={{cursor: 'pointer'}}>Library</span>
          <span className="label-md active">Timer</span>
        </nav>
        <Button variant="tertiary" onClick={logout}>Sign Out</Button>
      </header>

      <main className="dashboard-content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '4rem' }}>
        <h1 className="display-md">Cultivate Stillness</h1>
        <p className="body-lg subtitle" style={{ textAlign: 'center', maxWidth: '600px' }}>
          Take a moment to center yourself. The timer will gently track your designated meditation duration.
        </p>

        {isFinished ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', marginTop: '2rem' }}>
            <h2 className="title-sm" style={{ color: 'var(--color-primary)', fontSize: '2rem' }}>Session Complete.</h2>
            <p className="body-md">Your {selectedDuration} minute meditation has been logged to your history.</p>
            <Button variant="primary" style={{ marginTop: '1rem' }} onClick={resetTimer}>Meditate Again</Button>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ width: '100%', maxWidth: '400px', marginTop: '2rem' }}>
            <Card style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3rem 2rem' }}>
              <div 
                className="display-lg" 
                style={{ fontSize: '5rem', marginBottom: '2rem', fontVariantNumeric: 'tabular-nums' }}
              >
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </div>
              
              {!isActive && (
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                  {[5, 10, 15, 20].map(mins => (
                    <Button 
                      key={mins} 
                      variant={selectedDuration === mins ? 'primary' : 'secondary'} 
                      onClick={() => setDuration(mins)}
                      style={{ minWidth: 'auto', padding: '0.5rem 1rem' }}
                    >
                      {mins}m
                    </Button>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
                <Button variant={isActive ? "secondary" : "primary"} className="full-width" onClick={toggleTimer}>
                  {isActive ? "Pause" : "Start"}
                </Button>
                <Button variant="tertiary" onClick={resetTimer} style={{ flexShrink: 0 }}>
                  Reset
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </main>
    </div>
  );
};
