import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/LandingPage.css';
import AmbulanceButton from '../components/AmbulanceButton.jsx';

function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <div className="landing-page">
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="nav-container">
          <Link to="/" className="nav-logo">
            <img className="logo-icon" src="/logo.png" alt="DocSync logo" />
          </Link>
          <span className="nav-ambulance">🚑 Ambulance: 108</span>
          <ul className={`nav-menu ${mobileMenuOpen ? 'active' : ''}`}>
            <li><a href="#features" className="nav-link">Features</a></li>
            <li><a href="#about" className="nav-link">About</a></li>
            <li><a href="#contact" className="nav-link">Contact</a></li>
            <li><Link to="/login" className="nav-link login-link">Login</Link></li>
            <li><Link to="/register" className="register-link">Register</Link></li>
          </ul>
          <button
            type="button"
            className="hamburger"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </nav>

      {/* HERO */}
      <header className="hero">
        <div className="hero-inner">
          <div className="hero-content">
            <div className="hero-text">
              <h1 className="hero-title">
                DocSync — <span className="highlight">Campus Health, Simplified.</span>
              </h1>
              <p className="hero-subtitle">
                Book appointments, access digital prescriptions, and manage medical certificates in one secure
                place built exclusively for NITW students.
              </p>
              <div className="hero-buttons">
                <Link to="/register" className="btn btn-primary">
                  Get started in minutes
                </Link>
                <Link to="/login" className="btn btn-secondary">
                  I already have an account
                </Link>
              </div>
              <div className="hero-meta">
                <span><strong>24/7</strong> access to your medical records</span>
                <span><strong>Secure</strong> OTP-based login</span>
              </div>
            </div>

            <div className="hero-image">
              <div className="hero-panel">
                <div className="hero-panel-icon">⏱️</div>
                <h3>Fast Appointments</h3>
                <p>Book and manage your doctor visits in minutes, right from your phone or laptop.</p>
              </div>

              <div className="hero-mini-grid">
                <div className="hero-mini-card">
                  <div className="hero-mini-label">
                    <span className="icon">📄</span>
                    <span className="hero-mini-title">Digital Prescriptions</span>
                  </div>
                  <p className="hero-mini-text">Never lose a prescription again – everything is stored safely.</p>
                </div>
                <div className="hero-mini-card">
                  <div className="hero-mini-label">
                    <span className="icon">✅</span>
                    <span className="hero-mini-title">Certificate Management</span>
                  </div>
                  <p className="hero-mini-text">Request and track medical certificates for official use.</p>
                </div>
                <div className="hero-mini-card">
                  <div className="hero-mini-label">
                    <span className="icon">🚑</span>
                    <span className="hero-mini-title">Ambulance Requests</span>
                  </div>
                  <p className="hero-mini-text">Trigger emergency help quickly from within the campus.</p>
                </div>
                <div className="hero-mini-card">
                  <div className="hero-mini-label">
                    <span className="icon">🩺</span>
                    <span className="hero-mini-title">Doctor Availability</span>
                  </div>
                  <p className="hero-mini-text">See who is on duty before you visit the dispensary.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* FEATURES */}
      <section id="features" className="features-section">
        <div className="features">
          <div className="section-header">
            <div className="section-kicker">Student-first design</div>
            <h2>Everything you need for campus healthcare</h2>
            <p>DocSync connects students, doctors, and administrators so that care is fast, organised, and traceable.</p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📅</div>
              <h3>Smart appointment booking</h3>
              <p>Choose a doctor, pick a time slot, and receive instant confirmation.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💊</div>
              <h3>Digital prescription vault</h3>
              <p>View your prescriptions anytime and share with the pharmacy when needed.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📜</div>
              <h3>Certificates without chaos</h3>
              <p>Track request status for medical certificates without repeated follow‑ups.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔐</div>
              <h3>Secure by default</h3>
              <p>OTP verification, JWT-based sessions, and role-based access for every user.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="about">
        <div className="about-text">
          <h2>Built specifically for NIT Warangal</h2>
          <p>
            DocSync understands the rhythm of campus life – from early-morning clinics to last‑minute certificate
            requests before exams. Everything is tuned for students, faculty, and medical staff at NITW.
          </p>
          <p>
            Instead of juggling registers, slips, and phone calls, the dispensary team gets a single, clean dashboard
            to manage queues, records, and follow‑ups.
          </p>
          <div className="about-list">
            <div className="about-item">
              <span className="badge">✓</span>
              <span>Unified profile across appointments, prescriptions, and certificates.</span>
            </div>
            <div className="about-item">
              <span className="badge">✓</span>
              <span>Designed for low-friction usage on hostel Wi‑Fi and mobile data.</span>
            </div>
            <div className="about-item">
              <span className="badge">✓</span>
              <span>Role-based access for students, doctors, admins, and pharmacy.</span>
            </div>
            <div className="about-item">
              <span className="badge">✓</span>
              <span>Audit-friendly logs for official and administrative purposes.</span>
            </div>
          </div>
        </div>

        <div className="about-image">
          <div className="about-image-inner">
            <strong>“From queue to click.”</strong>
            <span>Imagine walking into the dispensary with your slot already booked and your records ready.</span>
            <span>DocSync aims to turn that into the default experience for every NITW student.</span>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="contact" className="cta">
        <div className="cta-inner">
          <h2>Ready to simplify campus healthcare?</h2>
          <p>
            Create your DocSync account and start managing appointments, prescriptions, and certificates in a few clicks.
          </p>
          <div className="cta-buttons">
            <Link to="/register" className="btn btn-primary">
              Get started
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Sign in instead
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-inner">
          <span>© {new Date().getFullYear()} DocSync · Built for NIT Warangal</span>
          <div className="footer-links">
            <a href="mailto:dispensary@nitw.ac.in">Contact</a>
            <a href="#features">Features</a>
            <a href="#about">About</a>
          </div>
        </div>
      </footer>

      <AmbulanceButton />
    </div>
  );
}

export default LandingPage;
