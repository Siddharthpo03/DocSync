import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { userService, appointmentService, prescriptionService, certificateService } from '../services/api';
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

function StudentDashboard({ previewData }) {
  const { user: contextUser } = useContext(AuthContext);
  const location = useLocation();
  const [profile, setProfile] = useState(previewData?.profile ?? null);
  const [loading, setLoading] = useState(!previewData);
  const [stats, setStats] = useState({ upcomingAppts: 0, prescriptions: 0, certificates: 0 });
  const [extensionStatus, setExtensionStatus] = useState(null);
  const [extendLoading, setExtendLoading] = useState(false);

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
    userService.getExtensionStatus().then((r) => setExtensionStatus(r.data)).catch(() => setExtensionStatus(null));
  }, [contextUser, previewData]);

  useEffect(() => {
    if (previewData || !contextUser) return;
    const fetchStats = async () => {
      try {
        const [apptRes, prescRes, certRes] = await Promise.all([
          appointmentService.listMy(),
          prescriptionService.listMy(),
          certificateService.listMy()
        ]);
        const appts = Array.isArray(apptRes.data) ? apptRes.data : apptRes.data?.data || [];
        const prescs = Array.isArray(prescRes.data) ? prescRes.data : prescRes.data?.data || [];
        const certs = Array.isArray(certRes.data) ? certRes.data : certRes.data?.data || [];
        const now = new Date();
        const upcoming = appts.filter(a => a.status === 'booked' && new Date(a.datetime) >= now).length;
        setStats({ upcomingAppts: upcoming, prescriptions: prescs.length, certificates: certs.length });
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
    { icon: '📅', label: 'Book Appointment', desc: 'Schedule a visit with a doctor', path: '/appointments/book' },
    { icon: '📋', label: 'View Prescriptions', desc: 'Access your medical records', path: '/prescriptions' },
    { icon: '📜', label: 'Medical Certificates', desc: 'Download or request certificates', path: '/certificates' },
    { icon: '✏️', label: 'Edit Profile', desc: 'Update your information', path: '/profile/edit' }
  ];

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container dashboard-student">
        <div className="dashboard-hero">
          <h1>🎓 Student Dashboard</h1>
          <p className="dashboard-greeting">{getGreeting()}, {user.name}</p>
          <p className="dashboard-meta">Roll No. {profile?.rollNumber || '—'} • {profile?.branch || '—'}</p>
          <p className="dashboard-datetime"><LiveDateTime /></p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-value">{stats.upcomingAppts}</div>
            <div className="stat-label">Upcoming Appointments</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-value">{stats.prescriptions}</div>
            <div className="stat-label">Prescriptions</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📜</div>
            <div className="stat-value">{stats.certificates}</div>
            <div className="stat-label">Certificates</div>
          </div>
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
                  alert(err.response?.data?.message || 'Failed to request extension');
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
                <strong>Roll Number</strong>
                <span>{profile.rollNumber || '—'}</span>
              </div>
              <div className="profile-item">
                <strong>Email</strong>
                <span>{profile.email}</span>
              </div>
              <div className="profile-item">
                <strong>Branch & Year</strong>
                <span>{profile.branch || '—'} • Year {profile.year || '—'}</span>
              </div>
              <div className="profile-item">
                <strong>Phone</strong>
                <span>{profile.phone || '—'}</span>
              </div>
              <div className="profile-item">
                <strong>Blood Group</strong>
                <span>{profile.bloodGroup ? <span className="blood-highlight">{profile.bloodGroup}</span> : '—'}</span>
              </div>
              <div className="profile-item">
                <strong>Hostel</strong>
                <span>{profile.hostelName && profile.hostelRoom ? `${profile.hostelName} - ${profile.hostelRoom}` : '—'}</span>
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

export default StudentDashboard;
