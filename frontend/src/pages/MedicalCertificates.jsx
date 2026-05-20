import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { certificateService, appointmentService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/Dashboard.css';

const TEMPLATE_LABELS = {
  sick_leave: 'Sick Leave Certificate',
  fitness: 'Fitness Certificate',
  medical_leave: 'Medical Leave Certificate',
  bonafide: 'Bonafide (Medical)',
  default: 'General Certificate'
};

const CERT_TEMPLATES = [
  { value: 'sick_leave', label: 'Sick Leave Certificate' },
  { value: 'fitness', label: 'Fitness Certificate' },
  { value: 'medical_leave', label: 'Medical Leave Certificate' },
  { value: 'bonafide', label: 'Bonafide (Medical)' },
  { value: 'default', label: 'General Certificate' }
];

function getTemplateLabel(template) {
  return TEMPLATE_LABELS[template] || (template || 'Certificate');
}

function MedicalCertificates() {
  const navigate = useNavigate();
  const [certificates, setCertificates] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    doctorId: '',
    template: 'sick_leave',
    data: { days: '', reason: '', remarks: '' }
  });

  const fetchData = async () => {
    try {
      const [certRes, apptRes] = await Promise.all([
        certificateService.listMy(),
        appointmentService.listMy()
      ]);
      setCertificates(Array.isArray(certRes.data) ? certRes.data : certRes.data?.data || []);
      setAppointments(Array.isArray(apptRes.data) ? apptRes.data : []);
    } catch (err) {
      console.error('Failed to fetch', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRequest = async (e) => {
    e.preventDefault();
    if (!form.doctorId) {
      setError('Please select a doctor');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await certificateService.request(form.doctorId, form.template, form.data);
      setForm({ doctorId: '', template: 'sick_leave', data: { days: '', reason: '', remarks: '' } });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const doctorOptions = [...new Map(appointments
    .filter((a) => a.Doctor?.userId)
    .map((a) => [a.Doctor.userId, { id: a.Doctor.userId, name: a.Doctor.User?.name || 'Doctor' }])
  ).values()];

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container">
        <div className="dashboard-hero">
          <h1>📜 Medical Certificates</h1>
          <p className="dashboard-greeting">Request certificates or view your approved ones</p>
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="profile-card" style={{ marginBottom: '1.5rem' }}>
          <h2>Request Certificate</h2>
          <p className="muted" style={{ marginBottom: '1rem' }}>Select the doctor you consulted and request a certificate. The doctor will review and approve it.</p>
          <form onSubmit={handleRequest}>
            <div className="form-group">
              <label>Select Doctor (from your consultations)</label>
              <select
                value={form.doctorId}
                onChange={(e) => setForm((f) => ({ ...f, doctorId: e.target.value }))}
                required
              >
                <option value="">— Choose doctor —</option>
                {doctorOptions.map((d) => (
                  <option key={d.id} value={d.id}>Dr. {d.name}</option>
                ))}
              </select>
              {doctorOptions.length === 0 && !loading && (
                <p className="muted">No consultations yet. Book and complete an appointment first.</p>
              )}
            </div>
            <div className="form-group">
              <label>Certificate Type</label>
              <select
                value={form.template}
                onChange={(e) => setForm((f) => ({ ...f, template: e.target.value }))}
              >
                {CERT_TEMPLATES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Days (if applicable)</label>
              <input
                type="number"
                min="1"
                placeholder="e.g. 3"
                value={form.data.days || ''}
                onChange={(e) => setForm((f) => ({
                  ...f,
                  data: { ...f.data, days: e.target.value }
                }))}
              />
            </div>
            <div className="form-group">
              <label>Reason / Remarks</label>
              <textarea
                rows={2}
                placeholder="Brief reason..."
                value={form.data.reason || form.data.remarks || ''}
                onChange={(e) => setForm((f) => ({
                  ...f,
                  data: { ...f.data, reason: e.target.value, remarks: e.target.value }
                }))}
              />
            </div>
            <button type="submit" className="btn-primary" disabled={submitting || doctorOptions.length === 0}>
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>

        <div className="profile-card">
          <h2>My Certificates</h2>
          {loading ? (
            <div className="dashboard-loading" style={{ minHeight: 120 }}>
              <div className="loading-spinner" />
              <span className="loading-text">Loading...</span>
            </div>
          ) : certificates.length === 0 ? (
            <p className="empty-state">No certificates yet. Submit a request above.</p>
          ) : (
            <div className="list-cards">
              {certificates.map((c) => (
                <div key={c.id} className="profile-card list-card certificate-card">
                  <div className="list-card-header">
                    <strong>{getTemplateLabel(c.template)}</strong>
                    {c.approved ? (
                      <span className="badge-approved">Approved</span>
                    ) : (
                      <span className="badge-pending">Pending</span>
                    )}
                  </div>
                  <p className="muted">Dr. {c.doctor?.name || '—'} • {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}</p>
                  {c.data && (c.data.days || c.data.reason || c.data.remarks) && (
                    <div className="certificate-details">
                      {c.data.days && <span>{c.data.days} day{c.data.days !== '1' ? 's' : ''}</span>}
                      {(c.data.reason || c.data.remarks) && <span> • {c.data.reason || c.data.remarks}</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-actions" style={{ marginTop: '1.5rem' }}>
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
            Back
          </button>
        </div>
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default MedicalCertificates;
