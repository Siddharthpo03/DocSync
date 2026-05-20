import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { prescriptionService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import LiveDateTime from '../components/LiveDateTime.jsx';
import '../styles/Dashboard.css';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function PharmacyDashboard() {
  const { user } = useContext(AuthContext);
  const [prescriptionCount, setPrescriptionCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await prescriptionService.listForPharmacy();
        const list = Array.isArray(res.data) ? res.data : [];
        setPrescriptionCount(list.length);
      } catch (err) {
        console.error('Failed to fetch pharmacy prescriptions', err);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetch();
  }, [user]);

  if (!user) return null;

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container dashboard-pharmacy">
        <div className="dashboard-hero">
          <h1>💊 Pharmacy Dashboard</h1>
          <p className="dashboard-greeting">{getGreeting()}, {user.name}</p>
          <p className="dashboard-meta">Dispensary - View prescriptions sent for fulfillment</p>
          <p className="dashboard-datetime"><LiveDateTime /></p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-value">{loading ? '—' : prescriptionCount}</div>
            <div className="stat-label">Prescriptions to Dispense</div>
          </div>
        </div>

        <div className="dashboard-actions">
          <h3>Quick Actions</h3>
          <div className="quick-actions">
            <Link to="/dashboard/pharmacy/prescriptions" className="action-card">
              <div className="action-icon">📋</div>
              <div>
                <div className="action-text">View Prescriptions</div>
                <div className="action-desc">Prescriptions sent by doctors for fulfillment</div>
              </div>
            </Link>
            <Link to="/profile/edit" className="action-card">
              <div className="action-icon">✏️</div>
              <div>
                <div className="action-text">Edit Profile</div>
                <div className="action-desc">Update your information</div>
              </div>
            </Link>
          </div>
        </div>
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default PharmacyDashboard;
