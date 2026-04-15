import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const ProtectedRoute = ({ children }) => {
  const { token, loading } = useContext(AuthContext);

  if (loading) {
    return <div className="page-container dashboard-page"><div className="dashboard-content"><p>Loading profile...</p></div></div>;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
