import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { certificateService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/Dashboard.css';

const TEMPLATE_LABELS = {
  sick_leave: 'Sick Leave',
  fitness: 'Fitness',
  medical_leave: 'Medical Leave',
  bonafide: 'Bonafide',
  default: 'General'
};

function DoctorCertificates() {
  const navigate = useNavigate();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approving, setApproving] = useState(null);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const res = await certificateService.listForDoctor();
      setCertificates(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setError('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApprove = async (id) => {
    setApproving(id);
    setError('');
    try {
      await certificateService.approve(id);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve');
    } finally {
      setApproving(null);
    }
  };

  const pendingCerts = certificates.filter((c) => !c.approved);
  const approvedCerts = certificates.filter((c) => c.approved);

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
          <h1>📜 Medical Certificates</h1>
          <p className="dashboard-greeting">Approve certificate requests from students</p>
        </div>

        {error && <div className="form-error">{error}</div>}

        {pendingCerts.length > 0 && (
          <div className="profile-card" style={{ marginBottom: '1.5rem' }}>
            <h2>Pending Requests</h2>
            <p className="muted" style={{ marginBottom: '1rem' }}>Students have requested these certificates. Approve to forward to student and admin.</p>
            <div className="list-cards">
              {pendingCerts.map((c) => (
                <div key={c.id} className="list-card">
                  <div className="list-card-header">
                    <strong>{c.student?.name || 'Patient'}</strong>
                    <span className="badge-pending">Pending</span>
                  </div>
                  <p className="muted">{TEMPLATE_LABELS[c.template] || c.template} • {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}</p>
                  {c.data?.days && <p className="muted">{c.data.days} day(s)</p>}
                  {(c.data?.reason || c.data?.remarks) && <p>{c.data.reason || c.data.remarks}</p>}
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ marginTop: '0.5rem', fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}
                    onClick={() => handleApprove(c.id)}
                    disabled={approving === c.id}
                  >
                    {approving === c.id ? 'Approving...' : 'Approve'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="profile-card">
          <h2>Approved</h2>
          {approvedCerts.length === 0 ? (
            <p className="empty-state">No approved certificates yet.</p>
          ) : (
            <div className="list-cards">
              {approvedCerts.map((c) => (
                <div key={c.id} className="list-card">
                  <div className="list-card-header">
                    <strong>{c.student?.name || 'Patient'}</strong>
                    <span className="badge-approved">Approved</span>
                  </div>
                  <p className="muted">{TEMPLATE_LABELS[c.template] || c.template} • {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="form-actions" style={{ marginTop: '1.5rem' }}>
          <button type="button" className="btn-secondary" onClick={() => navigate('/dashboard/doctor')}>
            ← Back to Dashboard
          </button>
        </div>
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default DoctorCertificates;
