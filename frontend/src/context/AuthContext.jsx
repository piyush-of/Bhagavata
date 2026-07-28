import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import { setAccessToken, setUnauthorizedHandler } from '../api/client';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    // On boot there's no access token in memory yet — attempt a silent
    // refresh using the httpOnly cookie (if the user has a valid session).
    setUnauthorizedHandler(() => {
      clearSession();
      navigate('/login');
    });

    (async () => {
      try {
        const me = await authApi.me();
        setUser(me);
      } catch {
        // No valid session — that's fine, user just isn't logged in.
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (email, password) => {
    const data = await authApi.login(email, password);
    setAccessToken(data.token);
    setUser(data.user);
    return true;
  };

  const signup = async (email, password, name) => {
    const data = await authApi.signup(email, password, name);
    setAccessToken(data.token);
    setUser(data.user);
    return true;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore — we clear client-side state regardless.
    }
    clearSession();
    navigate('/');
  };

  const refreshProfile = async () => {
    const me = await authApi.me();
    setUser(me);
    return me;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
