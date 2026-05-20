import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import { ambulanceService } from '../services/api';
import '../styles/AmbulanceButton.css';

function AmbulanceButton({ onRequestCreated }) {
  const { user } = useContext(AuthContext);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    location: '',
    emergency: 'Yes'
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openModal = () => {
    setFormData({
      name: user?.name || '',
      phone: user?.phone || '',
      location: '',
      emergency: 'Yes'
    });
    setError('');
    setSubmitted(false);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await ambulanceService.create(formData);
      setSubmitted(true);
      if (onRequestCreated) onRequestCreated(res.data?.request);
      setTimeout(() => {
        setShowModal(false);
        setSubmitted(false);
      }, 3000);
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Please log in to request an ambulance online, or call 108 / 0870-2462099 directly.');
      } else {
        setError(err.response?.data?.message || 'Failed to request ambulance. Please call 108 directly.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        className="ambulance-btn"
        onClick={openModal}
        title="Emergency · Ambulance 108"
      >
        <span className="ambulance-icon">🚑</span>
        <span className="ambulance-text">Emergency 108</span>
      </button>

      {showModal && (
        <div className="ambulance-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="ambulance-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              onClick={() => setShowModal(false)}
              aria-label="Close"
              type="button"
            >
              ×
            </button>

            {submitted ? (
              <div className="ambulance-success">
                <div className="success-icon">✓</div>
                <h2>Ambulance Requested!</h2>
                <p>Our ambulance is on the way.</p>
                <p className="emergency-number">Emergency: <strong>108</strong></p>
                <p className="dispatch-center">Expected arrival: 5-10 minutes</p>
              </div>
            ) : (
              <>
                <h2>Request Ambulance</h2>
                <p className="ambulance-subtitle">Fill in your details and we&apos;ll send an ambulance immediately</p>

                {error && <div className="ambulance-error" role="alert">{error}</div>}

                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label htmlFor="amb-name">Full Name *</label>
                    <input
                      type="text"
                      id="amb-name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="amb-phone">Phone Number *</label>
                    <input
                      type="tel"
                      id="amb-phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter your phone number"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="amb-location">Current Location *</label>
                    <input
                      type="text"
                      id="amb-location"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="Enter your location or hostel"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="amb-emergency">Is this an emergency? *</label>
                    <select
                      id="amb-emergency"
                      name="emergency"
                      value={formData.emergency}
                      onChange={handleInputChange}
                    >
                      <option value="Yes">Yes - Critical</option>
                      <option value="Moderate">Moderate - Urgent</option>
                      <option value="No">No - Non-urgent</option>
                    </select>
                  </div>

                  <button type="submit" className="btn-request" disabled={submitting}>
                    {submitting ? 'Requesting...' : '🚑 Request Ambulance Now'}
                  </button>
                </form>

                <div className="ambulance-info">
                  <p><strong>Direct Emergency Line:</strong> 108</p>
                  <p><strong>Dispensary Phone:</strong> 0870-2462099</p>
                  <p><strong>Dispensary Hotline:</strong> +91-9491065006</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default AmbulanceButton;
