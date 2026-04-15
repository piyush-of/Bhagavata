import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { motion } from 'framer-motion';
import './pages.css';

export const Welcome = () => {
  const navigate = useNavigate();
  const [showSub, setShowSub] = useState(false);
  const [typeText, setTypeText] = useState("");
  
  const fullText = "Namaste, Welcome to Bhagavata.";

  useEffect(() => {
    // Start typing after title fades in (timeout 1.2s)
    const timeoutId = setTimeout(() => {
      setShowSub(true);
      let currentIndex = 0;
      const intervalId = setInterval(() => {
        if (currentIndex <= fullText.length) {
          setTypeText(fullText.slice(0, currentIndex));
          currentIndex++;
        } else {
          clearInterval(intervalId);
        }
      }, 60); // typing speed
      
      return () => clearInterval(intervalId);
    }, 1200);

    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <div className="page-container welcome-page">
      <div className="welcome-content">
        {/* Site Name Appears */}
        <motion.h1 
          className="display-lg"
          initial={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        >
          Bhagavata
        </motion.h1>

        {/* Typing Animation */}
        <div style={{ minHeight: "4rem", marginBottom: "2.5rem" }}>
          {showSub && (
            <motion.p 
              className="body-lg subtitle"
              style={{ marginBottom: 0 }}
            >
              {typeText}
              {typeText.length !== fullText.length && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                >
                  |
                </motion.span>
              )}
            </motion.p>
          )}
        </div>
        
        {/* Actions fade in after typing is complete */}
        <motion.div 
          className="welcome-actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ 
            opacity: typeText.length === fullText.length ? 1 : 0, 
            y: typeText.length === fullText.length ? 0 : 20 
          }}
          transition={{ duration: 0.8 }}
        >
          <Button variant="primary" onClick={() => navigate('/login')}>
            Begin Journey
          </Button>
          <Button variant="secondary" onClick={() => navigate('/signup')}>
            Create Account
          </Button>
        </motion.div>
      </div>
    </div>
  );
};
