import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { appointmentService } from '../services/api';
import { Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/Dashboard.css';

function ViewAppointments() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await appointmentService.listForDoctor();
        setAppointments(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to fetch appointments', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const today = new Date().toDateString();
  const todayCount = appointments.filter((a) => new Date(a.datetime).toDateString() === today).length;
  const pendingCount = appointments.filter((a) => a.status === 'booked').length;

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container">
        <div className="dashboard-hero">
          <h1>📅 View Appointments</h1>
          <p className="dashboard-greeting">Today's schedule and upcoming</p>
        </div>

        <div className="dashboard-stats" style={{ marginBottom: '2rem' }}>
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-value">{todayCount}</div>
            <div className="stat-label">Today's Appointments</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏳</div>
            <div className="stat-value">{pendingCount}</div>
            <div className="stat-label">Pending</div>
          </div>
        </div>

        {loading ? (
          <div className="dashboard-loading">
            <div className="loading-spinner" />
            <span className="loading-text">Loading appointments...</span>
          </div>
        ) : appointments.length === 0 ? (
          <div className="profile-card">
            <p className="empty-state">No appointments scheduled.</p>
          </div>
        ) : (
          <div className="list-cards">
            {appointments
              .sort((a, b) => new Date(a.datetime) - new Date(b.datetime))
              .map((a) => (
                <div key={a.id} className="profile-card list-card">
                  <div className="list-card-header">
                    <strong>{a.student?.name || 'Patient'}</strong>
                    <span className={`badge-${a.status}`}>{a.status}</span>
                  </div>
                  <p className="muted">Roll: {a.student?.rollNumber || '—'} • {a.student?.email}</p>
                  <p>
                    {new Date(a.datetime).toLocaleString()} • {a.mode}
                  </p>
                  <Link
                    to="/dashboard/doctor/referrals/create"
                    state={{ studentId: a.studentId, appointmentId: a.id, studentName: a.student?.name }}
                    className="btn-primary"
                    style={{ display: 'inline-block', marginTop: '0.5rem', fontSize: '0.85rem', padding: '0.35rem 0.75rem' }}
                  >
                    🏥 Refer to Hospital
                  </Link>
                </div>
              ))}
          </div>
        )}

        <div className="form-actions" style={{ marginTop: '1.5rem' }}>
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
            Back
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => navigate('/dashboard/doctor/prescriptions/write')}
          >
            Write Prescription
          </button>
        </div>
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default ViewAppointments;
