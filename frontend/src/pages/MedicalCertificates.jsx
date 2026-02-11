import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { certificateService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/Dashboard.css';

function MedicalCertificates() {
  const navigate = useNavigate();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await certificateService.listMy();
        setCertificates(Array.isArray(res.data) ? res.data : res.data?.data || []);
      } catch (err) {
        console.error('Failed to fetch certificates', err);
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
          <h1>📜 Medical Certificates</h1>
          <p className="dashboard-greeting">Download or request certificates</p>
        </div>

        {loading ? (
          <div className="dashboard-loading">
            <div className="loading-spinner" />
            <span className="loading-text">Loading certificates...</span>
          </div>
        ) : certificates.length === 0 ? (
          <div className="profile-card">
            <p className="empty-state">No certificates yet. Certificates are issued by doctors after consultation.</p>
          </div>
        ) : (
          <div className="list-cards">
            {certificates.map((c) => (
              <div key={c.id} className="profile-card list-card">
                <div className="list-card-header">
                  <strong>Certificate</strong>
                  <span className="muted">
                    {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}
                  </span>
                </div>
                <p>Template: {c.template || 'default'}</p>
                {c.approved ? (
                  <span className="badge-approved">Approved</span>
                ) : (
                  <span className="badge-pending">Pending approval</span>
                )}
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

export default MedicalCertificates;
