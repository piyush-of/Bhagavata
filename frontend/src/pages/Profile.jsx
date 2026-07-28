import React, { useEffect, useState, useContext } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { LoadingState, ErrorState } from '../components/ui/StateViews';
import { NavHeader } from '../components/NavHeader';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import { authApi } from '../api/auth';
import { meditationsApi } from '../api/meditations';
import { useNavigate } from 'react-router-dom';
import './pages.css';

export const Profile = () => {
  const { user, refreshProfile, logout } = useContext(AuthContext);
  const toast = useContext(ToastContext);
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('loading');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    meditationsApi
      .stats()
      .then((data) => {
        setStats(data);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  const saveName = async (e) => {
    e.preventDefault();
    try {
      await authApi.updateProfile({ name });
      await refreshProfile();
      toast.success('Profile updated');
    } catch {
      toast.error('Could not update profile.');
    }
  };

  const deleteAccount = async () => {
    try {
      await authApi.deleteAccount();
      toast.info('Account deleted');
      logout();
      navigate('/');
    } catch {
      toast.error('Could not delete account.');
    }
  };

  return (
    <div className="page-container dashboard-page">
      <NavHeader />
      <main className="dashboard-content">
        <h1 className="display-md">Your Journey</h1>
        <p className="body-lg subtitle">
          Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'recently'}
        </p>

        <Card style={{ marginTop: '2rem', maxWidth: 420 }}>
          <h4 className="title-sm">Profile</h4>
          <form onSubmit={saveName} style={{ marginTop: '1rem' }}>
            <Input label="Full Name" id="name" value={name} onChange={(e) => setName(e.target.value)} />
            <Button type="submit" variant="primary">
              Save
            </Button>
          </form>
        </Card>

        <Card style={{ marginTop: '1.5rem', maxWidth: 420 }}>
          <h4 className="title-sm">Meditation stats</h4>
          {status === 'loading' && <LoadingState label="Loading stats..." />}
          {status === 'error' && <ErrorState message="Couldn't load stats." />}
          {status === 'ready' && stats && (
            <ul style={{ marginTop: '1rem', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li className="body-md">Total minutes: {stats.totalMinutes}</li>
              <li className="body-md">Total sessions: {stats.totalSessions}</li>
              <li className="body-md">This week: {stats.minutesThisWeek} min</li>
              <li className="body-md">This month: {stats.minutesThisMonth} min</li>
              <li className="body-md">Current streak: {stats.currentStreak} day(s)</li>
            </ul>
          )}
        </Card>

        <Card style={{ marginTop: '1.5rem', maxWidth: 420, borderColor: 'var(--color-error)' }}>
          <h4 className="title-sm" style={{ color: 'var(--color-error)' }}>
            Danger zone
          </h4>
          {!confirmDelete ? (
            <Button variant="tertiary" style={{ color: 'var(--color-error)', marginTop: '1rem' }} onClick={() => setConfirmDelete(true)}>
              Delete account
            </Button>
          ) : (
            <div style={{ marginTop: '1rem' }}>
              <p className="body-sm">This can&apos;t be undone. Delete your account and all data?</p>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem' }}>
                <Button variant="primary" style={{ background: 'var(--color-error)' }} onClick={deleteAccount}>
                  Yes, delete
                </Button>
                <Button variant="tertiary" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};
