import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { getDashboardPath } from '../utils/dashboard';
import '../styles/Header.css';

function Header() {
  const { user, logout } = useContext(AuthContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">DocSync</Link>
        <span className="header-ambulance">🚑 108</span>
        {user?.bloodGroup && (
          <div className="header-blood-badge" title="Blood Group">
            🩸 {user.bloodGroup}
          </div>
        )}
        <button
          type="button"
          className="header-hamburger"
          onClick={() => setMobileMenuOpen((o) => !o)}
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle menu"
          aria-controls="header-nav"
        >
          <span />
          <span />
          <span />
        </button>
        <nav id="header-nav" className={`header-nav ${mobileMenuOpen ? 'open' : ''}`}>
          <ul>
            {user ? (
              <>
                <li className="header-user-info">
                  <span className="header-user-name">{user.name} ({user.role})</span>
                  <span className="header-user-meta">
                    {[user.rollNumber, user.age, user.gender].filter(Boolean).join(' • ') || '—'}
                  </span>
                </li>
                <li><Link to={getDashboardPath(user.role)}>{user.role === 'admin' ? 'Admin Panel' : 'Dashboard'}</Link></li>
                <li>
                  <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="link-button">
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li><Link to="/login">Login</Link></li>
                <li><Link to="/register">Register</Link></li>
              </>
            )}
          </ul>
        </nav>
      </div>
      {mobileMenuOpen && (
        <div
          className="header-nav-overlay"
          onClick={() => setMobileMenuOpen(false)}
          onKeyDown={(e) => e.key === 'Escape' && setMobileMenuOpen(false)}
          role="button"
          tabIndex={0}
          aria-label="Close menu"
        />
      )}
    </header>
  );
}

export default Header;
