import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { userService, appointmentService, prescriptionService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import LiveDateTime from '../components/LiveDateTime.jsx';
import '../styles/Dashboard.css';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function OtherDashboard() {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ upcomingAppts: 0, prescriptions: 0 });
  const [extensionStatus, setExtensionStatus] = useState(null);
  const [extendLoading, setExtendLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (!user) return;
    userService.getExtensionStatus().then((r) => setExtensionStatus(r.data)).catch(() => setExtensionStatus(null));
  }, [user]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await userService.getProfile();
        setProfile(res.data);
      } catch (err) {
        console.error('Failed to fetch profile', err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchProfile();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      try {
        const [apptRes, prescRes] = await Promise.all([
          appointmentService.listMy(),
          prescriptionService.listMy()
        ]);
        const appts = Array.isArray(apptRes.data) ? apptRes.data : apptRes.data?.data || [];
        const prescs = Array.isArray(prescRes.data) ? prescRes.data : prescRes.data?.data || [];
        const now = new Date();
        const upcoming = appts.filter(a => a.status === 'booked' && new Date(a.datetime) >= now).length;
        setStats({ upcomingAppts: upcoming, prescriptions: prescs.length });
      } catch (err) {
        console.error('Failed to fetch dashboard stats', err);
      }
    };
    fetchStats();
  }, [user, location.pathname]);

  if (!user) return null;

  if (loading) {
    return (
      <>
        <Header />
        <div className="dashboard-loading">
          <div className="loading-spinner" />
          <span className="loading-text">Loading your dashboard...</span>
        </div>
      </>
    );
  }

  const actions = [
    { icon: '📅', label: 'Book Appointment', desc: 'Schedule a visit with a doctor', path: '/appointments/book' },
    { icon: '📋', label: 'View Prescriptions', desc: 'Access your medical records', path: '/prescriptions' },
    { icon: '🏥', label: 'View Referrals', desc: 'Referrals to external hospitals', path: '/referrals' },
    { icon: '✏️', label: 'Edit Profile', desc: 'Update your information', path: '/profile/edit' }
  ];

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container dashboard-other">
        <div className="dashboard-hero">
          <div className="dashboard-hero-row">
            <div className="dashboard-avatar">{user.name?.charAt(0)?.toUpperCase()}</div>
            <div>
              <h1>Dashboard</h1>
              <p className="dashboard-greeting">{getGreeting()}, {user.name}</p>
            </div>
          </div>
          <p className="dashboard-meta">{profile?.roleOther ? `Category: ${profile.roleOther}` : 'Welcome to DocSync'}</p>
          <p className="dashboard-datetime"><LiveDateTime /></p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-info">
              <div className="stat-value">{stats.upcomingAppts}</div>
              <div className="stat-label">Upcoming</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-info">
              <div className="stat-value">{stats.prescriptions}</div>
              <div className="stat-label">Prescriptions</div>
            </div>
          </div>
          {profile?.bloodGroup && (
            <div className="stat-card">
              <div className="stat-icon">🩸</div>
              <div className="stat-info">
                <div className="stat-value">{profile.bloodGroup}</div>
                <div className="stat-label">Blood Group</div>
              </div>
            </div>
          )}
        </div>

        {extensionStatus?.open && !extensionStatus?.hasPendingRequest && (
          <div className="profile-card" style={{ borderColor: 'var(--primary)', background: 'rgba(var(--primary-rgb, 59, 130, 246), 0.05)' }}>
            <h2>📅 Extend Account</h2>
            <p style={{ marginBottom: '1rem', fontSize: '0.95rem' }}>
              Extension window is open (Apr 15 – May 31). Request an extension to keep your account active.
            </p>
            <button
              type="button"
              className="btn-primary"
              disabled={extendLoading}
              onClick={async () => {
                setExtendLoading(true);
                try {
                  await userService.requestExtension();
                  setExtensionStatus((s) => s ? { ...s, hasPendingRequest: true } : s);
                } catch (err) {
                  showToast(err.response?.data?.message || 'Failed to request extension');
                } finally {
                  setExtendLoading(false);
                }
              }}
            >
              {extendLoading ? 'Submitting...' : 'Request Extension'}
            </button>
          </div>
        )}
        {extensionStatus?.hasPendingRequest && (
          <div className="profile-card" style={{ borderColor: 'var(--admin-warning, #f59e0b)' }}>
            <p>⏳ Your extension request is pending admin approval.</p>
          </div>
        )}
        <div className="profile-card">
          <h2>My Profile</h2>
          {profile && (
            <div className="profile-grid">
              <div className="profile-item">
                <strong>Name</strong>
                <span>{profile.name}</span>
              </div>
              <div className="profile-item">
                <strong>Category</strong>
                <span>{profile.roleOther || '—'}</span>
              </div>
              <div className="profile-item">
                <strong>Email</strong>
                <span>{profile.email}</span>
              </div>
              <div className="profile-item">
                <strong>Phone</strong>
                <span>{profile.phone || '—'}</span>
              </div>
              <div className="profile-item">
                <strong>Blood Group</strong>
                <span>{profile.bloodGroup ? <span className="blood-highlight">{profile.bloodGroup}</span> : '—'}</span>
              </div>
            </div>
          )}
        </div>

        <div className="dashboard-actions">
          <h3>Quick Actions</h3>
          <div className="quick-actions">
            {actions.map((a, i) => (
              <Link key={i} to={a.path} className="action-card">
                <div className="action-icon">{a.icon}</div>
                <div>
                  <div className="action-text">{a.label}</div>
                  <div className="action-desc">{a.desc}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
      <AmbulanceButton />
      {toast && (
        <div className={`dashboard-toast ${toast.type}`} role="alert">
          {toast.type === 'error' && '✕ '}{toast.message}
        </div>
      )}
    </div>
  );
}

export default OtherDashboard;
