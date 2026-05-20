import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { appointmentService, medicineService, prescriptionService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/Dashboard.css';

function WritePrescription() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    appointmentId: '',
    studentId: '',
    notes: '',
    sendToPharmacy: true,
    medicines: [{ name: '', dosage: '', duration: '' }]
  });

  useEffect(() => {
    const fetch = async () => {
      try {
        const [apptRes, medRes] = await Promise.all([
          appointmentService.listForDoctor(),
          medicineService.list()
        ]);
        setAppointments(Array.isArray(apptRes.data) ? apptRes.data : []);
        setMedicines(Array.isArray(medRes.data) ? medRes.data : medRes.data?.data || []);
      } catch (err) {
        setError('Failed to load data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const addMedicine = () => {
    setForm((f) => ({ ...f, medicines: [...f.medicines, { name: '', dosage: '', duration: '' }] }));
  };

  const updateMedicine = (i, field, value) => {
    setForm((f) => ({
      ...f,
      medicines: f.medicines.map((m, j) => (j === i ? { ...m, [field]: value } : m))
    }));
  };

  const removeMedicine = (i) => {
    if (form.medicines.length <= 1) return;
    setForm((f) => ({ ...f, medicines: f.medicines.filter((_, j) => j !== i) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.appointmentId || !form.studentId) {
      setError('Please select an appointment/patient');
      return;
    }
    const medLines = form.medicines
      .filter((m) => m.name?.trim())
      .map((m) => ({
        name: m.name,
        dosage: m.dosage || '',
        duration: m.duration || '',
        medicineId: medicines.find((x) => x.name === m.name)?.id
      }));
    if (medLines.length === 0) {
      setError('Add at least one medicine');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const createRes = await prescriptionService.create(form.appointmentId, medLines, form.notes, form.studentId);
      const pres = createRes.data?.data ?? createRes.data;
      const presId = pres?.id;
      if (form.sendToPharmacy && presId) {
        try {
          await prescriptionService.sendToPharmacy(presId);
        } catch (sendErr) {
          const msg = sendErr.response?.data?.message || sendErr.message;
          setError(`Prescription created but could not send to pharmacy: ${msg}`);
          setSubmitting(false);
          return;
        }
      }
      navigate('/dashboard/doctor');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create prescription');
    } finally {
      setSubmitting(false);
    }
  };

  const selectAppointment = (appt) => {
    setForm((f) => ({
      ...f,
      appointmentId: appt.id,
      studentId: appt.studentId
    }));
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

  const bookedAppointments = appointments.filter((a) => a.status === 'booked');

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container">
        <div className="dashboard-hero">
          <h1>💊 Write Prescription</h1>
          <p className="dashboard-greeting">Create prescriptions for patients</p>
        </div>

        <form onSubmit={handleSubmit} className="profile-card" style={{ maxWidth: 640 }}>
          {error && <div className="form-error">{error}</div>}
          <div className="form-group">
            <label>Select Appointment / Patient</label>
            <select
              value={form.appointmentId}
              onChange={(e) => {
                const a = bookedAppointments.find((x) => x.id === e.target.value);
                if (a) selectAppointment(a);
              }}
              required
            >
              <option value="">— Choose —</option>
              {bookedAppointments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.student?.name} — {new Date(a.datetime).toLocaleString()}
                </option>
              ))}
            </select>
          </div>
          {bookedAppointments.length === 0 && (
            <p className="muted">No booked appointments. Patient must book first.</p>
          )}

          <div className="form-group medicines-section">
            <div className="medicines-section-card">
              <div className="medicines-section-header">
                <span className="medicines-icon">💊</span>
                <div>
                  <h3 className="medicines-section-title">Medicines</h3>
                  <p className="medicines-section-subtitle">Add medicines, dosage and duration</p>
                </div>
              </div>
              {medicines.length === 0 && (
                <p className="medicine-empty-hint">No medicines in inventory. Add medicines in Admin first.</p>
              )}
              <div className="medicine-table">
                <div className="medicine-row-header">
                  <span className="medicine-col-medicine">Medicine</span>
                  <span className="medicine-col-tablets">Tablets</span>
                  <span className="medicine-col-days">Days</span>
                  <span className="medicine-col-action" />
                </div>
                {form.medicines.map((m, i) => (
                  <div key={i} className="medicine-row">
                    <select
                      value={m.name}
                      onChange={(e) => updateMedicine(i, 'name', e.target.value)}
                      className={`medicine-select ${!m.name ? 'empty' : ''}`}
                      required
                    >
                      <option value="">Choose from inventory</option>
                      {medicines.map((x) => (
                        <option key={x.id} value={x.name}>
                          {x.name} {x.brand ? `(${x.brand})` : ''}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      placeholder="0"
                      value={m.dosage}
                      onChange={(e) => updateMedicine(i, 'dosage', e.target.value)}
                      className="medicine-input-number"
                      title="Tablets per dose"
                    />
                    <input
                      type="number"
                      min="1"
                      placeholder="0"
                      value={m.duration}
                      onChange={(e) => updateMedicine(i, 'duration', e.target.value)}
                      className="medicine-input-number"
                      title="Days"
                    />
                    <button type="button" onClick={() => removeMedicine(i)} className="btn-remove-medicine" title="Remove">
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={addMedicine} className="btn-add-medicine">
                <span className="btn-add-icon">+</span>
                Add another medicine
              </button>
            </div>
          </div>
          <div className="form-group send-to-pharmacy-option">
            <div
              className={`send-to-pharmacy-card ${form.sendToPharmacy ? 'active' : ''}`}
              onClick={() => setForm((f) => ({ ...f, sendToPharmacy: !f.sendToPharmacy }))}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setForm((f) => ({ ...f, sendToPharmacy: !f.sendToPharmacy }))}
            >
              <div className="send-to-pharmacy-icon">📤</div>
              <div className="send-to-pharmacy-content">
                <div className="send-to-pharmacy-label">Send to pharmacy after creating</div>
                <p className="send-to-pharmacy-desc">Prescription will appear in the pharmacy view immediately for dispensing</p>
              </div>
              <div className={`send-to-pharmacy-toggle ${form.sendToPharmacy ? 'on' : ''}`}>
                <span className="send-to-pharmacy-dot" />
              </div>
            </div>
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              rows={3}
              placeholder="Additional instructions"
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Create Prescription'}
            </button>
          </div>
        </form>
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default WritePrescription;
