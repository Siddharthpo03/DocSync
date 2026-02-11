import React, { useState } from 'react';
import '../styles/AmbulanceButton.css';

function AmbulanceButton() {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    location: '',
    emergency: 'Yes'
  });
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real app, this would send to backend
    console.log('Ambulance Request:', formData);
    setSubmitted(true);
    
    // Reset and close modal after 3 seconds
    setTimeout(() => {
      setShowModal(false);
      setSubmitted(false);
      setFormData({
        name: '',
        phone: '',
        location: '',
        emergency: 'Yes'
      });
    }, 3000);
  };

  return (
    <>
      {/* Floating Ambulance Button */}
      <button 
        className="ambulance-btn"
        onClick={() => setShowModal(true)}
        title="Request Ambulance"
      >
        <span className="ambulance-icon">🚑</span>
        <span className="ambulance-text">Ambulance</span>
      </button>

      {/* Modal Overlay */}
      {showModal && (
        <div className="ambulance-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="ambulance-modal" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close"
              onClick={() => setShowModal(false)}
            >
              ×
            </button>

            {submitted ? (
              <div className="ambulance-success">
                <div className="success-icon">✓</div>
                <h2>Ambulance Requested!</h2>
                <p>Our ambulance is on the way.</p>
                <p className="emergency-number">Emergency: <strong>100</strong></p>
                <p className="dispatch-center">Expected arrival: 5-10 minutes</p>
              </div>
            ) : (
              <>
                <h2>Request Ambulance</h2>
                <p className="ambulance-subtitle">Fill in your details and we'll send an ambulance immediately</p>
                
                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label htmlFor="name">Full Name *</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">Phone Number *</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Enter your phone number"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="location">Current Location *</label>
                    <input
                      type="text"
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="Enter your location or hostel"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="emergency">Is this an emergency? *</label>
                    <select
                      id="emergency"
                      name="emergency"
                      value={formData.emergency}
                      onChange={handleInputChange}
                    >
                      <option value="Yes">Yes - Critical</option>
                      <option value="Moderate">Moderate - Urgent</option>
                      <option value="No">No - Non-urgent</option>
                    </select>
                  </div>

                  <button type="submit" className="btn-request">
                    🚑 Request Ambulance Now
                  </button>
                </form>

                <div className="ambulance-info">
                  <p><strong>Direct Emergency Line:</strong> 100</p>
                  <p><strong>Dispensary Hotline:</strong> +91-XXXXX-XXXXX</p>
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
