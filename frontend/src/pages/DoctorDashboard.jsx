import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { userService, appointmentService, ambulanceService } from '../services/api';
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

function DoctorDashboard() {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ todayCount: 0, completedToday: 0, pending: 0 });
  const [ambStats, setAmbStats] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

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
        const res = await appointmentService.listForDoctor();
        const appts = Array.isArray(res.data) ? res.data : [];
        const today = new Date().toDateString();
        const todayAppts = appts.filter(a => new Date(a.datetime).toDateString() === today);
        const completedToday = todayAppts.filter(a => a.status === 'completed').length;
        const pending = appts.filter(a => a.status === 'booked').length;
        setStats({
          todayCount: todayAppts.length,
          completedToday,
          pending
        });
      } catch (err) {
        console.error('Failed to fetch dashboard stats', err);
      }
    };
    fetchStats();
    ambulanceService.getStats().then((r) => setAmbStats(r.data)).catch(() => {});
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
    { icon: '📅', label: 'View Appointments', desc: "Today's schedule and upcoming", path: '/dashboard/doctor/appointments' },
    { icon: '🕐', label: 'Set Availability', desc: 'Manage your consultation slots', path: '/dashboard/doctor/availability' },
    { icon: '💊', label: 'Write Prescriptions', desc: 'Create prescriptions for patients', path: '/dashboard/doctor/prescriptions/write' },
    { icon: '📜', label: 'Medical Certificates', desc: 'Create and approve certificates', path: '/dashboard/doctor/certificates' },
    { icon: '🏥', label: 'Refer to Hospital', desc: 'Refer critical patient to external facility', path: '/dashboard/doctor/referrals/create' },
    { icon: '🚑', label: 'Ambulance Requests', desc: `Manage emergency requests${ambStats?.pending ? ` (${ambStats.pending} pending)` : ''}`, path: '/dashboard/doctor/ambulance' },
    { icon: '✏️', label: 'Edit Profile', desc: 'Update your information', path: '/profile/edit' }
  ];

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container dashboard-doctor">
        <div className="dashboard-hero">
          <div className="dashboard-hero-row">
            <div className="dashboard-avatar">{user.name?.charAt(0)?.toUpperCase()}</div>
            <div>
              <h1>Doctor Dashboard</h1>
              <p className="dashboard-greeting">{getGreeting()}, Dr. {user.name}</p>
            </div>
          </div>
          <p className="dashboard-meta">Manage appointments, prescriptions &amp; patient care</p>
          <p className="dashboard-datetime"><LiveDateTime /></p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-info">
              <div className="stat-value">{stats.todayCount}</div>
              <div className="stat-label">Today&apos;s Appointments</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <div className="stat-value">{stats.completedToday}</div>
              <div className="stat-label">Completed Today</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-info">
              <div className="stat-value">{stats.pending}</div>
              <div className="stat-label">Pending</div>
            </div>
          </div>
          {ambStats && ambStats.activeTotal > 0 && (
            <Link to="/dashboard/doctor/ambulance" className="stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="stat-icon">🚑</div>
              <div className="stat-info">
                <div className="stat-value">{ambStats.activeTotal}</div>
                <div className="stat-label">Active Ambulance</div>
              </div>
            </Link>
          )}
        </div>

        <div className="profile-card">
          <h2>My Profile</h2>
          {profile && (
            <div className="profile-grid">
              <div className="profile-item">
                <strong>Name</strong>
                <span>{profile.name}</span>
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

export default DoctorDashboard;
