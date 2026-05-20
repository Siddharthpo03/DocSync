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

        <div className="book-layout">
          <form onSubmit={handleSubmit} className="profile-card book-form">
            {error && <div className="form-error" role="alert">{error}</div>}
            <div className="form-group">
              <label htmlFor="book-specialty">Specialty</label>
              <select id="book-specialty" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
                {SPECIALTIES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="book-doctor">Select Doctor</label>
              <select
                id="book-doctor"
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
              <label htmlFor="book-datetime">Date & Time</label>
              <input
                id="book-datetime"
                type="datetime-local"
                value={selected.datetime}
                onChange={(e) => setSelected((s) => ({ ...s, datetime: e.target.value }))}
                min={new Date().toISOString().slice(0, 16)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="book-mode">Mode</label>
              <select
                id="book-mode"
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
            {loading && <div className="loading-text">Loading doctors...</div>}
            {!loading && doctors.length === 0 && (
              <p className="dashboard-meta" style={{ marginTop: '1rem' }}>No doctors available for booking. Doctors must be set as available in their dashboard.</p>
            )}
          </form>

          <aside className="book-schedule">
            <div className="schedule-card">
              <h3 className="schedule-title">🏥 Health Centre Hours</h3>
              <div className="schedule-hours">
                <div className="schedule-hours-row">
                  <span className="schedule-day-label">Working Days</span>
                  <span className="schedule-time-label">8:00 AM – 1:00 PM &amp; 3:00 PM – 8:00 PM</span>
                </div>
                <div className="schedule-hours-row">
                  <span className="schedule-day-label">Saturday &amp; Sunday</span>
                  <span className="schedule-time-label">9:00 AM – 1:00 PM</span>
                </div>
              </div>
            </div>

            <div className="schedule-card">
              <h3 className="schedule-title">🩺 Visiting Specialists</h3>
              <p className="schedule-subtitle">The Health Centre has visiting doctors in the following departments</p>
              <div className="schedule-table-wrap">
                <table className="schedule-table">
                  <thead>
                    <tr>
                      <th>Specialist</th>
                      <th>Day</th>
                      <th>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Psychiatrist</td>
                      <td>Wednesday</td>
                      <td>5:00 PM – 6:00 PM</td>
                    </tr>
                    <tr>
                      <td>Gynaecologist</td>
                      <td>Tuesday</td>
                      <td>4:00 PM – 5:00 PM</td>
                    </tr>
                    <tr>
                      <td>Cardiologist</td>
                      <td>1st Thursday</td>
                      <td>10:00 AM – 3:00 PM</td>
                    </tr>
                    <tr>
                      <td>Dermatologist</td>
                      <td>Every Friday</td>
                      <td>4:00 PM – 5:30 PM</td>
                    </tr>
                    <tr>
                      <td>Pulmonologist</td>
                      <td>Every Mon &amp; Thu</td>
                      <td>4:00 PM – 6:00 PM</td>
                    </tr>
                    <tr>
                      <td>Dental Doctor</td>
                      <td>Every Thursday</td>
                      <td>3:00 PM – 5:00 PM</td>
                    </tr>
                    <tr>
                      <td>Pediatrician</td>
                      <td>1st Wed / month</td>
                      <td>10:00 AM – 12:00 PM</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="schedule-card schedule-emergency">
              <h3 className="schedule-title">🚑 Emergency</h3>
              <div className="schedule-emergency-numbers">
                <div><strong>Ambulance:</strong> 108</div>
                <div><strong>Dispensary:</strong> 0870-2462099</div>
                <div><strong>Hotline:</strong> +91-9491065006</div>
              </div>
            </div>
          </aside>
        </div>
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
