import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { appointmentService, referralService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/Dashboard.css';

function CreateReferral() {
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = location.state || {};
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    studentId: prefill.studentId || '',
    appointmentId: prefill.appointmentId || '',
    reason: '',
    hospitalName: '',
    hospitalAddress: '',
    urgency: 'critical',
    notes: ''
  });

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await appointmentService.listForDoctor();
        setAppointments(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        setError('Failed to load appointments');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const selectPatient = (studentId, appointmentId) => {
    setForm((f) => ({ ...f, studentId, appointmentId }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.studentId || !form.reason?.trim() || !form.hospitalName?.trim()) {
      setError('Please select a patient, provide reason, and hospital name');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await referralService.create(form);
      navigate('/dashboard/doctor');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create referral');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="dashboard-loading">
          <div className="loading-spinner" />
          <span className="loading-text">Loading...</span>
        </div>
      </>
    );
  }

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container">
        <div className="dashboard-hero">
          <h1>🏥 Refer to External Hospital</h1>
          <p className="dashboard-greeting">Refer patient to a better facility when condition is critical</p>
          <p className="dashboard-meta" style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Use when the patient needs specialized care outside the dispensary
          </p>
        </div>

        <form onSubmit={handleSubmit} className="profile-card" style={{ maxWidth: 560 }}>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="form-group">
            <label htmlFor="referral-patient">Select Patient <span className="required">*</span></label>
            <select
              id="referral-patient"
              value={form.studentId}
              onChange={(e) => {
                const a = appointments.find((x) => x.studentId === e.target.value);
                if (a) selectPatient(a.studentId, a.id);
                else setForm((f) => ({ ...f, studentId: '', appointmentId: '' }));
              }}
              required
            >
              <option value="">— Choose patient —</option>
              {[...new Map(appointments.map((a) => [a.studentId, a])).values()].map((a) => (
                <option key={a.id} value={a.studentId}>
                  {a.student?.name || 'Patient'} ({a.student?.rollNumber || a.student?.email})
                </option>
              ))}
            </select>
            {appointments.length === 0 && (
              <p className="muted" style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                No patients in appointments. Patient must have an appointment record.
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="referral-reason">Reason for referral (critical condition) <span className="required">*</span></label>
            <textarea
              id="referral-reason"
              placeholder="e.g. Suspected cardiac emergency, needs immediate specialist evaluation..."
              value={form.reason}
              onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
              rows={3}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="referral-hospital">Hospital / Facility name <span className="required">*</span></label>
            <input
              id="referral-hospital"
              type="text"
              placeholder="e.g. CARE Hospital, Apollo Hospital"
              value={form.hospitalName}
              onChange={(e) => setForm((f) => ({ ...f, hospitalName: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="referral-address">Hospital address</label>
            <input
              id="referral-address"
              type="text"
              placeholder="Address, city"
              value={form.hospitalAddress}
              onChange={(e) => setForm((f) => ({ ...f, hospitalAddress: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label htmlFor="referral-urgency">Urgency</label>
            <select
              id="referral-urgency"
              value={form.urgency}
              onChange={(e) => setForm((f) => ({ ...f, urgency: e.target.value }))}
            >
              <option value="critical">Critical (immediate)</option>
              <option value="urgent">Urgent</option>
              <option value="routine">Routine</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="referral-notes">Additional notes</label>
            <textarea
              id="referral-notes"
              placeholder="Any other instructions for the receiving facility"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              rows={2}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Referral'}
            </button>
          </div>
        </form>
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default CreateReferral;
