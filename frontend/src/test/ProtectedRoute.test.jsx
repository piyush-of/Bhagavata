import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { AuthContext } from '../context/AuthContext';

function renderWithAuth(authValue) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={['/home']}>
        <Routes>
          <Route
            path="/home"
            element={
              <ProtectedRoute>
                <div>Secret Home</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('ProtectedRoute', () => {
  it('shows a loading state while auth is resolving', () => {
    renderWithAuth({ user: null, loading: true });
    expect(screen.getByText(/loading profile/i)).toBeInTheDocument();
  });

  it('redirects to /login when there is no user', () => {
    renderWithAuth({ user: null, loading: false });
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('renders children when a user is present', () => {
    renderWithAuth({ user: { id: '1', email: 'a@b.com' }, loading: false });
    expect(screen.getByText('Secret Home')).toBeInTheDocument();
  });
});
