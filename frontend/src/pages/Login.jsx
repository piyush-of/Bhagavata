import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { motion } from 'framer-motion';
import { AuthContext } from '../context/AuthContext';
import './pages.css';

export const Login = ({ isSignup }) => {
  const navigate = useNavigate();
  const { login, signup } = useContext(AuthContext);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      if (isSignup) {
        await signup(email, password, name);
      } else {
        await login(email, password);
      }
      navigate('/home');
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="page-container auth-page">
      <motion.div 
        className="auth-form-container"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="display-md">{isSignup ? "Begin Your Journey" : "Welcome Back"}</h2>
        <p className="body-md">Continue your path of reflection.</p>
        
        {errorMsg && <div style={{ color: 'var(--color-error)', marginBottom: '1rem' }}>{errorMsg}</div>}
        
        <form onSubmit={handleSubmit} className="auth-form">
          {isSignup && (
            <Input 
              label="Full Name" 
              id="name" 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required={isSignup}
            />
          )}
          <Input 
            label="Email Address" 
            id="email" 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required 
          />
          <Input 
            label="Password" 
            id="password" 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required 
          />
          
          <Button type="submit" variant="primary" className="full-width">
            {isSignup ? "Create Account" : "Sign In"}
          </Button>
        </form>
        
        <div className="auth-footer">
          {isSignup ? (
             <Button variant="tertiary" onClick={() => navigate('/login')}>
              Already have an account? Sign In
            </Button>
          ) : (
             <Button variant="tertiary" onClick={() => navigate('/signup')}>
              New here? Create an account
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
