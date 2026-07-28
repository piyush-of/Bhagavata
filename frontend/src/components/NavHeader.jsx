import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, UserCircle } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';

// Shared floating nav bar used across all authenticated pages.
export const NavHeader = ({ active }) => {
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);

  const link = (key, label, path) => (
    <span
      className={`label-md${active === key ? ' active' : ''}`}
      onClick={() => navigate(path)}
      style={{ cursor: 'pointer' }}
    >
      {label}
    </span>
  );

  return (
    <header className="glass-panel floating-nav">
      <h3 className="title-sm">Bhagavata</h3>
      <nav className="nav-links">
        {link('home', 'Home', '/home')}
        {link('library', 'Library', '/library')}
        {link('timer', 'Timer', '/timer')}
        {link('bookmarks', 'Bookmarks', '/bookmarks')}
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
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
};
