import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { prescriptionService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/Dashboard.css';

function formatMedicines(medicines) {
  if (!medicines?.length) return '—';
  return medicines.map((m) => {
    const name = m.name || m.medicineName || 'Medicine';
    const tabs = m.dosage ? ` ${m.dosage} tablet${m.dosage === '1' ? '' : 's'}` : '';
    const days = m.duration ? ` (${m.duration} day${m.duration === '1' ? '' : 's'})` : '';
    return `${name}${tabs}${days}`;
  }).join(' • ');
}

function PharmacyPrescriptions() {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await prescriptionService.listForPharmacy();
        setPrescriptions(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to fetch prescriptions', err);
        setPrescriptions([]);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container">
        <div className="dashboard-hero pharmacy-hero">
          <div>
            <h1>📋 Prescriptions for Dispensing</h1>
            <p className="dashboard-greeting">Prescriptions sent by doctors — ready to dispense</p>
          </div>
          <span className="pharmacy-count">{prescriptions.length} prescription{prescriptions.length !== 1 ? 's' : ''}</span>
        </div>

        {loading ? (
          <div className="dashboard-loading">
            <div className="loading-spinner" />
            <span className="loading-text">Loading prescriptions...</span>
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="profile-card pharmacy-empty">
            <div className="pharmacy-empty-icon">💊</div>
            <p className="empty-state">No prescriptions sent to pharmacy yet.</p>
            <p className="muted">Doctors will send prescriptions here after creating them.</p>
          </div>
        ) : (
          <div className="pharmacy-table-wrap">
            <table className="pharmacy-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Patient</th>
                  <th>Roll No.</th>
                  <th>Contact</th>
                  <th>Doctor</th>
                  <th>Medicines</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {prescriptions.map((p) => (
                  <tr key={p.id}>
                    <td className="pharmacy-date">
                      {p.createdAt ? new Date(p.createdAt).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short'
                      }) : '—'}
                    </td>
                    <td className="pharmacy-patient">
                      <strong>{p.student?.name || 'Patient'}</strong>
                    </td>
                    <td>{p.student?.rollNumber || '—'}</td>
                    <td className="pharmacy-contact">
                      <span className="contact-email">{p.student?.email || '—'}</span>
                      {p.student?.phone && (
                        <span className="contact-phone"> • {p.student.phone}</span>
                      )}
                    </td>
                    <td className="pharmacy-doctor">Dr. {p.doctor?.name || '—'}</td>
                    <td className="pharmacy-medicines">{formatMedicines(p.medicines)}</td>
                    <td className="pharmacy-notes">{p.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="form-actions" style={{ marginTop: '1.5rem' }}>
          <button type="button" className="btn-secondary" onClick={() => navigate('/dashboard/pharmacy')}>
            ← Back to Dashboard
          </button>
        </div>
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default PharmacyPrescriptions;
