import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doctorService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/Dashboard.css';

function SetAvailability() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [online, setOnline] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await doctorService.getMyProfile();
        setOnline(!!res.data?.online);
      } catch (err) {
        setError('Failed to load availability');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await doctorService.setAvailability(online, undefined);
      navigate('/dashboard/doctor');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update availability');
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
          <h1>🕐 Set Availability</h1>
          <p className="dashboard-greeting">Manage your consultation status</p>
        </div>

        <form onSubmit={handleSubmit} className="profile-card" style={{ maxWidth: 480 }}>
          {error && <div className="form-error">{error}</div>}
          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <input
              type="checkbox"
              id="online"
              checked={online}
              onChange={(e) => setOnline(e.target.checked)}
            />
            <label htmlFor="online" style={{ marginBottom: 0 }}>
              I am available for consultations
            </label>
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default SetAvailability;
