import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { referralService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/Dashboard.css';

function ViewReferrals() {
  const navigate = useNavigate();
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await referralService.listMy();
        setReferrals(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('Failed to fetch referrals', err);
        setReferrals([]);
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
          <h1>🏥 My Referrals</h1>
          <p className="dashboard-greeting">Referrals to external hospitals</p>
          <p className="dashboard-meta" style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
            When your doctor refers you to a better facility for critical care
          </p>
        </div>

        {loading ? (
          <div className="dashboard-loading">
            <div className="loading-spinner" />
            <span className="loading-text">Loading referrals...</span>
          </div>
        ) : referrals.length === 0 ? (
          <div className="profile-card">
            <p className="empty-state">No referrals yet.</p>
            <p className="muted">If your doctor refers you to an external hospital, it will appear here.</p>
          </div>
        ) : (
          <div className="list-cards">
            {referrals.map((r) => (
              <div
                key={r.id}
                className="profile-card list-card"
                style={{
                  borderLeft: `4px solid ${
                    r.urgency === 'critical' ? 'var(--danger, #dc3545)' : r.urgency === 'urgent' ? 'var(--warning, #ffc107)' : 'var(--primary)'
                  }`
                }}
              >
                <div className="list-card-header">
                  <strong>{r.hospitalName}</strong>
                  <span
                    className="badge"
                    style={{
                      background: r.urgency === 'critical' ? 'var(--danger, #dc3545)' : r.urgency === 'urgent' ? 'var(--warning, #ffc107)' : 'var(--primary)',
                      color: 'white',
                      padding: '0.2rem 0.5rem',
                      borderRadius: 4,
                      fontSize: '0.8rem'
                    }}
                  >
                    {r.urgency}
                  </span>
                </div>
                <p style={{ marginTop: '0.5rem' }}><strong>Reason:</strong> {r.reason}</p>
                {r.hospitalAddress && (
                  <p className="muted"><strong>Address:</strong> {r.hospitalAddress}</p>
                )}
                {r.notes && <p className="muted"><strong>Notes:</strong> {r.notes}</p>}
                <p className="muted" style={{ marginTop: '0.75rem', fontSize: '0.85rem' }}>
                  Referred by Dr. {r.Doctor?.User?.name || '—'} • {r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}
                </p>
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

export default ViewReferrals;
