import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { doctorService, appointmentService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import { getDashboardPath } from '../utils/dashboard';
import { isOutsideHours, isWeekendAfternoon, getBookingHoursHint, AMBULANCE_NUMBER } from '../utils/booking';
import '../styles/Dashboard.css';

const SPECIALTIES = [
  { value: '', label: 'All' },
  { value: 'general', label: 'General' },
  { value: 'cardiology', label: 'Cardiology' },
  { value: 'ortho', label: 'Orthopedics' },
  { value: 'dermat', label: 'Dermatology' }
];

function BookAppointment() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [selected, setSelected] = useState({ doctorId: '', datetime: '', mode: 'in-person' });
  const [afterHoursModal, setAfterHoursModal] = useState(false);
  const [afterHoursEmergency, setAfterHoursEmergency] = useState(null);
  const [requestingDoctor, setRequestingDoctor] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await doctorService.list(specialty || undefined, true);
        const data = res.data;
        setDoctors(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load doctors');
        setDoctors([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [specialty]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selected.doctorId || !selected.datetime) {
      setError('Please select a doctor and date/time');
      return;
    }

    const outsideCheck = isOutsideHours(selected.datetime);
    if (outsideCheck.outside) {
      if (outsideCheck.isWeekendAfternoon) {
        setAfterHoursModal(true);
        setAfterHoursEmergency(null);
      } else {
        setError(outsideCheck.reason || 'Selected time is outside hospital hours.');
      }
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await appointmentService.book(selected.doctorId, selected.datetime, selected.mode);
      navigate(getDashboardPath(user?.role || 'student'));
    } catch (err) {
      const code = err.response?.data?.code;
      const msg = err.response?.data?.message;
      if (code === 'OUTSIDE_HOURS' || code === 'OUTSIDE_HOURS_WEEKEND') {
        setError(msg || 'Selected time is outside hospital hours.');
      } else {
        setError(msg || 'Failed to book appointment');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAfterHoursEmergency = (isEmergency) => {
    setAfterHoursEmergency(isEmergency);
    if (isEmergency) {
      setTimeout(() => setAfterHoursModal(false), 3000);
    }
  };

  const handleAfterHoursRequestDoctor = async () => {
    if (!selected.doctorId) return;
    setRequestingDoctor(true);
    try {
      await appointmentService.requestAfterHours(selected.doctorId);
      setAfterHoursModal(false);
      navigate(getDashboardPath(user?.role || 'student'));
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed');
    } finally {
      setRequestingDoctor(false);
    }
  };

  const selectedDoctor = doctors.find((d) => d.id === selected.doctorId);

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container">
        <div className="dashboard-hero">
          <h1>📅 Book Appointment</h1>
          <p className="dashboard-greeting">Schedule a visit with a doctor</p>
          <p className="dashboard-meta" style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
            {getBookingHoursHint()}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="profile-card" style={{ maxWidth: 560 }}>
          {error && <div className="form-error">{error}</div>}
          <div className="form-group">
            <label>Specialty</label>
            <select value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
              {SPECIALTIES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Select Doctor</label>
            <select
              value={selected.doctorId}
              onChange={(e) => setSelected((s) => ({ ...s, doctorId: e.target.value }))}
              required
            >
              <option value="">— Choose doctor —</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  Dr. {d.User?.name || 'Unknown'} ({d.specialization})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Date & Time</label>
            <input
              type="datetime-local"
              value={selected.datetime}
              onChange={(e) => setSelected((s) => ({ ...s, datetime: e.target.value }))}
              min={new Date().toISOString().slice(0, 16)}
              required
            />
          </div>
          <div className="form-group">
            <label>Mode</label>
            <select
              value={selected.mode}
              onChange={(e) => setSelected((s) => ({ ...s, mode: e.target.value }))}
            >
              <option value="in-person">In-person</option>
              <option value="online">Online</option>
            </select>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Booking...' : 'Book Appointment'}
            </button>
          </div>
        </form>

        {loading && <div className="loading-text">Loading doctors...</div>}
        {!loading && doctors.length === 0 && (
          <p className="dashboard-meta">No doctors available for booking. Doctors must be set as available in their dashboard.</p>
        )}
      </div>
      <AmbulanceButton />

      {/* After-hours / Weekend modal */}
      {afterHoursModal && (
        <div className="booking-modal-overlay" onClick={() => afterHoursEmergency !== null && setAfterHoursModal(false)}>
          <div className="booking-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Outside Consultation Hours</h3>
            <p className="booking-modal-text">
              No consultation on weekends after 12 PM. Mon–Fri: 8 AM–8 PM, Sat–Sun: 8 AM–12 PM. If you fell sick during off hours, please use the options below.
            </p>
            <div className="booking-ambulance-box">
              <strong>🚑 Emergency ambulance:</strong> {AMBULANCE_NUMBER}
            </div>
            <p className="booking-modal-question">Is it an emergency?</p>
            <div className="booking-modal-buttons">
              {afterHoursEmergency === null ? (
                <>
                  <button type="button" className="btn-primary" onClick={() => handleAfterHoursEmergency(true)}>
                    Yes, it&apos;s an emergency
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => handleAfterHoursEmergency(false)}>
                    No, not an emergency
                  </button>
                </>
              ) : afterHoursEmergency ? (
                <p className="booking-emergency-msg">
                  Please call ambulance <strong>{AMBULANCE_NUMBER}</strong> immediately.
                </p>
              ) : (
                <div className="booking-request-doctor">
                  <p>
                    We can notify Dr. {selectedDoctor?.User?.name || 'your selected doctor'}. If they are free, they may contact you and prescribe medicine.
                  </p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={handleAfterHoursRequestDoctor}
                    disabled={requestingDoctor}
                  >
                    {requestingDoctor ? 'Sending...' : 'Send request to doctor'}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setAfterHoursModal(false)}>
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BookAppointment;
