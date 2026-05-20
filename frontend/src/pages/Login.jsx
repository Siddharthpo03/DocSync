import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import { AuthContext } from '../context/AuthContext.jsx';
import { getDashboardPath } from '../utils/dashboard';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import './Login.css';
import './Register.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await authService.login(email, password);
      login(res.data.token, res.data.user);
      navigate(getDashboardPath(res.data.user.role));
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-auth">
      <div className="register-brand">
        <Link to="/"><img src="/logo.png" alt="DocSync HMS Logo" className="hms-logo" /></Link>
        <p>Advanced Hospital Management System</p>
        <ul>
          <li>✔ Secure Patient Records</li>
          <li>✔ Real-time Doctor Availability</li>
          <li>✔ Emergency Response System</li>
          <li>✔ University Dispensary Integration</li>
        </ul>
      </div>

      <div className="register-form-panel">
        <div className="register-form-card auth-login-card">
          <form onSubmit={handleLogin}>
            <h2>Welcome Back</h2>
            <p className="subtitle">Sign in with your registered email</p>

            {error && <div className="error-message" role="alert">{error}</div>}

            <div className="form-group">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div className="password-field">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button type="button" className="toggle-pw" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                  {showPassword ? '🔐' : '🚪'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <div className="form-footer auth-links">
              <Link to="/forgot-password">Forgot Password?</Link>
              <Link to="/register">Create Account</Link>
            </div>
          </form>
        </div>
      </div>

      <AmbulanceButton />
    </div>
  );
}

export default Login;
