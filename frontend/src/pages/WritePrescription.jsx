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
      await prescriptionService.create(form.appointmentId, medLines, form.notes, form.studentId);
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

          <div className="form-group">
            <label>Medicines</label>
            {form.medicines.map((m, i) => (
              <div key={i} className="medicine-row">
                <select
                  value={m.name}
                  onChange={(e) => updateMedicine(i, 'name', e.target.value)}
                  style={{ flex: 1 }}
                >
                  <option value="">— Medicine —</option>
                  {medicines.map((x) => (
                    <option key={x.id} value={x.name}>
                      {x.name} {x.brand ? `(${x.brand})` : ''}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Dosage"
                  value={m.dosage}
                  onChange={(e) => updateMedicine(i, 'dosage', e.target.value)}
                  style={{ width: 120 }}
                />
                <input
                  type="text"
                  placeholder="Duration"
                  value={m.duration}
                  onChange={(e) => updateMedicine(i, 'duration', e.target.value)}
                  style={{ width: 100 }}
                />
                <button type="button" onClick={() => removeMedicine(i)} className="btn-remove">
                  ×
                </button>
              </div>
            ))}
            <button type="button" onClick={addMedicine} className="btn-add">
              + Add medicine
            </button>
          </div>
          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              rows={3}
              placeholder="Additional instructions..."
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
