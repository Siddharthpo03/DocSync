import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { prescriptionService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/Dashboard.css';

function ViewPrescriptions() {
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await prescriptionService.listMy();
        setPrescriptions(Array.isArray(res.data) ? res.data : res.data?.data || []);
      } catch (err) {
        console.error('Failed to fetch prescriptions', err);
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
        <div className="dashboard-hero">
          <h1>📋 My Prescriptions</h1>
          <p className="dashboard-greeting">Your medical records</p>
        </div>

        {loading ? (
          <div className="dashboard-loading">
            <div className="loading-spinner" />
            <span className="loading-text">Loading prescriptions...</span>
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="profile-card">
            <p className="empty-state">No prescriptions yet.</p>
          </div>
        ) : (
          <div className="list-cards">
            {prescriptions.map((p) => (
              <div key={p.id} className="profile-card list-card">
                <div className="list-card-header">
                  <strong>Dr. {p.doctor?.name || 'Unknown'}</strong>
                  <span className="muted">
                    {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—'}
                  </span>
                </div>
                {p.notes && <p className="list-card-notes">{p.notes}</p>}
                {p.medicines?.length > 0 && (
                  <ul className="medicine-list">
                    {p.medicines.map((m, i) => {
                      const name = m.name || m.medicineName || 'Medicine';
                      const tabs = m.dosage ? ` — ${m.dosage} tablet${m.dosage === '1' ? '' : 's'}` : '';
                      const days = m.duration ? ` (${m.duration} day${m.duration === '1' ? '' : 's'})` : '';
                      return <li key={i}>{name}{tabs}{days}</li>;
                    })}
                  </ul>
                )}
                {p.sentToPharmacy && <span className="badge-sent">Sent to pharmacy</span>}
              </div>
            ))}
          </div>
        )}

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

export default ViewPrescriptions;
