import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { userService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import { getDashboardPath } from '../utils/dashboard';
import '../styles/Dashboard.css';

function EditProfile() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ age: '', hostelName: '', hostelRoom: '', address: '', altPhone: '' });

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await userService.getProfile();
        const p = res.data;
        setProfile(p);
        setForm({
          age: p.age ?? '',
          hostelName: p.hostelName ?? '',
          hostelRoom: p.hostelRoom ?? '',
          address: p.address ?? '',
          altPhone: p.altPhone ?? ''
        });
      } catch (err) {
        setError('Failed to load profile');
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
      await userService.updateProfile(form);
      navigate(getDashboardPath(user?.role || profile?.role || 'student'));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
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
          <span className="loading-text">Loading profile...</span>
        </div>
      </>
    );
  }

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container">
        <div className="dashboard-hero">
          <h1>✏️ Edit Profile</h1>
          <p className="dashboard-greeting">Update your information</p>
        </div>

        <form onSubmit={handleSubmit} className="profile-card" style={{ maxWidth: 560 }}>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="form-group">
            <label htmlFor="edit-age">Age</label>
            <input
              id="edit-age"
              type="number"
              min="1"
              max="120"
              value={form.age}
              onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-hostelName">Hostel Name</label>
            <input
              id="edit-hostelName"
              type="text"
              value={form.hostelName}
              onChange={(e) => setForm((f) => ({ ...f, hostelName: e.target.value }))}
              placeholder="e.g. Hostel A"
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-hostelRoom">Hostel Room</label>
            <input
              id="edit-hostelRoom"
              type="text"
              value={form.hostelRoom}
              onChange={(e) => setForm((f) => ({ ...f, hostelRoom: e.target.value }))}
              placeholder="e.g. 101"
            />
          </div>
          <div className="form-group">
            <label>Address</label>
            <textarea
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              rows={3}
            />
          </div>
          <div className="form-group">
            <label htmlFor="edit-altPhone">Alternate Phone</label>
            <input
              id="edit-altPhone"
              type="tel"
              value={form.altPhone}
              onChange={(e) => setForm((f) => ({ ...f, altPhone: e.target.value }))}
              placeholder="Optional"
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default EditProfile;
