import React from 'react';
import { Link } from 'react-router-dom';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/NotFound.css';

function NotFound() {
  return (
    <div className="not-found">
      <div className="not-found-content">
        <div className="not-found-code">404</div>
        <h1>Page not found</h1>
        <p>The page you're looking for doesn't exist or has been moved.</p>
        <div className="not-found-actions">
          <Link to="/" className="not-found-btn primary">Go home</Link>
          <Link to="/login" className="not-found-btn secondary">Login</Link>
        </div>
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default NotFound;
