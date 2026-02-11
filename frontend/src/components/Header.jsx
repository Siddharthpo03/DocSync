import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { getDashboardPath } from '../utils/dashboard';
import '../styles/Header.css';

function Header() {
  const { user, logout, isPreview } = useContext(AuthContext);

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo">DocSync</Link>
        <span className="header-ambulance">🚑 100</span>
        {user?.bloodGroup && (
          <div className="header-blood-badge" title="Blood Group">
            🩸 {user.bloodGroup}
          </div>
        )}
        <nav>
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
                <li><Link to="/preview/student">Preview</Link></li>
                <li>
                  <button onClick={logout} className="link-button">
                    {isPreview ? 'Exit preview' : 'Logout'}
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
    </header>
  );
}

export default Header;
