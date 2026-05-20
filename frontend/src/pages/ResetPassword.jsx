import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import './Login.css';
import './Register.css';

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const emailFromUrl = searchParams.get('email') || '';
  const [email, setEmail] = useState(emailFromUrl);
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword(email, otp, password);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired code');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="register-auth">
        <div className="register-brand">
          <Link to="/"><img src="/logo.png" alt="DocSync" className="hms-logo" /></Link>
          <p>Advanced Hospital Management System</p>
        </div>
        <div className="register-form-panel">
          <div className="register-form-card auth-login-card">
            <div className="success-icon">✓</div>
            <h2>Password reset successful</h2>
            <p className="subtitle">You can now log in with your new password</p>
            <button className="btn-primary" onClick={() => navigate('/login')} style={{ width: '100%' }}>
              Go to Login
            </button>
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
          <h2>Reset Password</h2>
          <p className="subtitle">Enter the code from your email and your new password</p>

          {error && <div className="error-message" role="alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="reset-email">Email</label>
              <input
                id="reset-email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="reset-otp">6-digit code</label>
              <input
                id="reset-otp"
                type="text"
                placeholder="000000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="reset-password">New password</label>
              <div className="password-field">
                <input
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button type="button" className="toggle-pw" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                  {showPassword ? '🔐' : '🚪'}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="reset-confirm">Confirm password</label>
              <input
                id="reset-confirm"
                type="password"
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Resetting...' : 'Reset password'}
            </button>
            <div className="form-footer auth-links" style={{ marginTop: '1rem' }}>
              <Link to="/forgot-password">Resend code</Link>
              <Link to="/login">Back to Login</Link>
            </div>
          </form>
        </div>
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default ResetPassword;
