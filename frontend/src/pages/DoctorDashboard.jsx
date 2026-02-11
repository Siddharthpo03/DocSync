import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { userService, appointmentService } from '../services/api';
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

function DoctorDashboard({ previewData }) {
  const { user: contextUser } = useContext(AuthContext);
  const location = useLocation();
  const [profile, setProfile] = useState(previewData?.profile ?? null);
  const [loading, setLoading] = useState(!previewData);
  const [stats, setStats] = useState({ todayCount: 0, completedToday: 0, pending: 0 });

  const user = previewData ? previewData.user : contextUser;

  useEffect(() => {
    if (previewData) return;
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
    if (contextUser) fetchProfile();
  }, [contextUser, previewData]);

  useEffect(() => {
    if (previewData || !contextUser) return;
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
  }, [contextUser, previewData, location.pathname]);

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
    { icon: '📅', label: 'View Appointments', desc: 'Today\'s schedule and upcoming', path: '/dashboard/doctor/appointments' },
    { icon: '🕐', label: 'Set Availability', desc: 'Manage your consultation slots', path: '/dashboard/doctor/availability' },
    { icon: '💊', label: 'Write Prescriptions', desc: 'Create prescriptions for patients', path: '/dashboard/doctor/prescriptions/write' },
    { icon: '✏️', label: 'Edit Profile', desc: 'Update your information', path: '/profile/edit' }
  ];

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container dashboard-doctor">
        <div className="dashboard-hero">
          <h1>🩺 Doctor Dashboard</h1>
          <p className="dashboard-greeting">{getGreeting()}, Dr. {user.name}</p>
          <p className="dashboard-meta">Manage appointments and prescriptions</p>
          <p className="dashboard-datetime"><LiveDateTime /></p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-value">{stats.todayCount}</div>
            <div className="stat-label">Today's Appointments</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-value">{stats.completedToday}</div>
            <div className="stat-label">Completed Today</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-value">{stats.pending}</div>
            <div className="stat-label">Pending</div>
          </div>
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
    </div>
  );
}

export default DoctorDashboard;
