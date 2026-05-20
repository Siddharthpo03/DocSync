import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import './Login.css';
import './Register.css';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [useSecurityQuestions, setUseSecurityQuestions] = useState(false);
  const [question1, setQuestion1] = useState('');
  const [question2, setQuestion2] = useState('');
  const [answer1, setAnswer1] = useState('');
  const [answer2, setAnswer2] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authService.requestPasswordReset(email.trim().toLowerCase());
      if (res.data?.useSecurityQuestions) {
        setUseSecurityQuestions(true);
        setQuestion1(res.data.question1 || '');
        setQuestion2(res.data.question2 || '');
      } else {
        setSent(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAnswers = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.verifySecurityAnswers(email, answer1, answer2);
      navigate(`/reset-password?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Incorrect answers');
    } finally {
      setLoading(false);
    }
  };

  if (useSecurityQuestions) {
    return (
      <div className="register-auth">
        <div className="register-brand">
          <Link to="/"><img src="/logo.png" alt="DocSync" className="hms-logo" /></Link>
          <p>Advanced Hospital Management System</p>
        </div>
        <div className="register-form-panel">
          <div className="register-form-card auth-login-card">
            <h2>Security Questions</h2>
            <p className="subtitle">Answer your security questions to reset your password</p>
            {error && <div className="error-message" role="alert">{error}</div>}
            <form onSubmit={handleVerifyAnswers}>
              <div className="form-group">
                <label htmlFor="answer1">{question1}</label>
                <input
                  id="answer1"
                  type="text"
                  placeholder="Your answer"
                  value={answer1}
                  onChange={(e) => setAnswer1(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="answer2">{question2}</label>
                <input
                  id="answer2"
                  type="text"
                  placeholder="Your answer"
                  value={answer2}
                  onChange={(e) => setAnswer2(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify & Get Reset Code'}
              </button>
              <div className="form-footer auth-links" style={{ marginTop: '1rem' }}>
                <button type="button" style={{ background: 'none', border: 'none', color: 'var(--primary, #1976d2)', cursor: 'pointer', padding: 0, marginRight: '1rem' }} onClick={() => { setUseSecurityQuestions(false); setError(''); }}>← Back</button>
                <Link to="/login">Back to Login</Link>
              </div>
            </form>
          </div>
        </div>
        <AmbulanceButton />
      </div>
    );
  }

  if (sent) {
    return (
      <div className="register-auth">
        <div className="register-brand">
          <Link to="/"><img src="/logo.png" alt="DocSync" className="hms-logo" /></Link>
          <p>Advanced Hospital Management System</p>
        </div>
        <div className="register-form-panel">
          <div className="register-form-card auth-login-card">
            <div className="success-icon">✉️</div>
            <h2>Check your email</h2>
            <p className="subtitle">We sent a reset code to {email}</p>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Enter the 6-digit code on the next screen to reset your password.
            </p>
            <Link to={`/reset-password?email=${encodeURIComponent(email)}`} className="btn-primary" style={{ display: 'block', textAlign: 'center' }}>
              Enter reset code
            </Link>
            <div className="form-footer auth-links" style={{ marginTop: '1rem' }}>
              <Link to="/login">Back to Login</Link>
            </div>
          </div>
        </div>
        <AmbulanceButton />
      </div>
    );
  }

  return (
    <div className="register-auth">
      <div className="register-brand">
        <Link to="/"><img src="/logo.png" alt="DocSync" className="hms-logo" /></Link>
        <p>Advanced Hospital Management System</p>
      </div>
      <div className="register-form-panel">
        <div className="register-form-card auth-login-card">
          <h2>Forgot Password?</h2>
          <p className="subtitle">Enter your email to receive a reset code</p>

          {error && <div className="error-message" role="alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="forgot-email">Email</label>
              <input
                id="forgot-email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Sending...' : 'Send reset code'}
            </button>
            <div className="form-footer auth-links" style={{ marginTop: '1rem' }}>
              <Link to="/login">Back to Login</Link>
            </div>
          </form>
        </div>
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default ForgotPassword;
