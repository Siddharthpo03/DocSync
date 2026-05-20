import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { userService, appointmentService, prescriptionService, certificateService, ambulanceService } from '../services/api';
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

function StudentDashboard() {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ upcomingAppts: 0, prescriptions: 0, certificates: 0 });
  const [extensionStatus, setExtensionStatus] = useState(null);
  const [extendLoading, setExtendLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [ambulanceRequests, setAmbulanceRequests] = useState([]);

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
    userService.getExtensionStatus().then((r) => setExtensionStatus(r.data)).catch(() => setExtensionStatus(null));
    refreshAmbulance();
  }, [user]);

  const refreshAmbulance = () => {
    if (!user) return;
    ambulanceService.listMy().then((r) => setAmbulanceRequests(Array.isArray(r.data) ? r.data : [])).catch(() => setAmbulanceRequests([]));
  };

  const onAmbulanceCreated = (newRequest) => {
    if (newRequest?.id) {
      setAmbulanceRequests((prev) => [newRequest, ...prev]);
    }
    setTimeout(refreshAmbulance, 1500);
  };

  useEffect(() => {
    const activeAmb = ambulanceRequests.filter(r => ['pending', 'dispatched', 'en_route', 'arrived'].includes(r.status));
    if (activeAmb.length === 0) return;
    const iv = setInterval(refreshAmbulance, 15000);
    return () => clearInterval(iv);
  }, [ambulanceRequests]);

  useEffect(() => {
    if (!user) return;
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
    { icon: '📜', label: 'Medical Certificates', desc: 'Download or request certificates', path: '/certificates' },
    { icon: '✏️', label: 'Edit Profile', desc: 'Update your information', path: '/profile/edit' }
  ];

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container dashboard-student">
        <div className="dashboard-hero">
          <div className="dashboard-hero-row">
            <div className="dashboard-avatar">{user.name?.charAt(0)?.toUpperCase()}</div>
            <div>
              <h1>Student Dashboard</h1>
              <p className="dashboard-greeting">{getGreeting()}, {user.name}</p>
            </div>
          </div>
          <p className="dashboard-meta">Roll No. {profile?.rollNumber || '—'} &bull; {profile?.branch || '—'} &bull; Year {profile?.year || '—'}</p>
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
          <div className="stat-card">
            <div className="stat-icon">📜</div>
            <div className="stat-info">
              <div className="stat-value">{stats.certificates}</div>
              <div className="stat-label">Certificates</div>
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

        <div className={`amb-tracker${ambulanceRequests.filter(r => ['pending', 'dispatched', 'en_route', 'arrived'].includes(r.status)).length > 0 ? '' : ' amb-tracker-idle'}`}>
          <div className="amb-tracker-header">
            <h3 className="amb-tracker-title">🚑 Ambulance Status</h3>
            <button type="button" className="amb-tracker-refresh" onClick={refreshAmbulance} title="Refresh">↻</button>
          </div>
          {ambulanceRequests.filter(r => ['pending', 'dispatched', 'en_route', 'arrived'].includes(r.status)).length > 0 ? (
            ambulanceRequests
              .filter(r => ['pending', 'dispatched', 'en_route', 'arrived'].includes(r.status))
              .map((r) => {
                const steps = ['pending', 'dispatched', 'en_route', 'arrived'];
                const currentIdx = steps.indexOf(r.status);
                return (
                  <div key={r.id} className="amb-tracker-card">
                    <div className="amb-tracker-meta">
                      <span>📍 {r.location}</span>
                      <span className={`amb-tracker-severity amb-tracker-severity-${r.emergencyLevel}`}>
                        {r.emergencyLevel === 'critical' ? '🔴 Critical' : r.emergencyLevel === 'moderate' ? '🟡 Moderate' : '🟢 Non-urgent'}
                      </span>
                    </div>
                    <div className="amb-tracker-steps">
                      {steps.map((step, i) => (
                        <div key={step} className={`amb-tracker-step${i <= currentIdx ? ' active' : ''}${i === currentIdx ? ' current' : ''}`}>
                          <div className="amb-tracker-dot">
                            {i < currentIdx ? '✓' : i === currentIdx ? (
                              <span className="amb-tracker-pulse" />
                            ) : ''}
                          </div>
                          <span className="amb-tracker-step-label">
                            {step === 'pending' ? 'Requested' : step === 'dispatched' ? 'Dispatched' : step === 'en_route' ? 'En Route' : 'Arrived'}
                          </span>
                        </div>
                      ))}
                    </div>
                    {r.assignedTo && <p className="amb-tracker-info">Assigned: {r.assignedTo}</p>}
                    {r.notes && <p className="amb-tracker-info">Note: {r.notes}</p>}
                    <p className="amb-tracker-time">Requested at {new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{r.respondedAt ? ` · Responded at ${new Date(r.respondedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}</p>
                  </div>
                );
              })
          ) : (
            <div className="amb-tracker-empty">
              <p>No active ambulance requests</p>
              <p className="amb-tracker-empty-hint">When you request an ambulance using the 🚑 button, its live status will appear here.</p>
            </div>
          )}
        </div>

        {ambulanceRequests.filter(r => ['completed', 'cancelled'].includes(r.status)).length > 0 && (
          <details className="amb-history">
            <summary className="amb-history-summary">🚑 Past Ambulance Requests ({ambulanceRequests.filter(r => ['completed', 'cancelled'].includes(r.status)).length})</summary>
            <div className="amb-history-list">
              {ambulanceRequests
                .filter(r => ['completed', 'cancelled'].includes(r.status))
                .map((r) => (
                  <div key={r.id} className="amb-history-item">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <span>📍 {r.location}</span>
                      <span className={`amb-tracker-severity amb-tracker-severity-${r.status === 'completed' ? 'done' : 'cancelled'}`}>
                        {r.status === 'completed' ? '✓ Completed' : '✕ Cancelled'}
                      </span>
                    </div>
                    <p className="amb-tracker-time" style={{ marginTop: '0.25rem' }}>
                      {new Date(r.createdAt).toLocaleDateString()} at {new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                ))
              }
            </div>
          </details>
        )}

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
      <AmbulanceButton onRequestCreated={onAmbulanceCreated} />
      {toast && (
        <div className={`dashboard-toast ${toast.type}`} role="alert">
          {toast.type === 'error' && '✕ '}{toast.message}
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;
