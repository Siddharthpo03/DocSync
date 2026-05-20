import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import './Register.css';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// NIT Warangal roll number: YY + BRANCH_CODE + SECTION + ROLL (e.g. 23CSB0A46)
const NITW_BRANCH_CODES = {
  CSB: 'CSE',
  CSE: 'CSE',
  ECB: 'ECE',
  ECE: 'ECE',
  EEE: 'EEE',
  MEC: 'Mechanical',
  MEE: 'Mechanical',
  CIV: 'Civil',
  CHE: 'Chemical',
  CHY: 'Chemical',
  MME: 'Metallurgy',
  BIE: 'Biotechnology',
  CND: 'CND'
};

function parseNITWRollNumber(roll) {
  const s = String(roll || '').toUpperCase().trim();
  if (s.length < 6) return { year: null, branch: null };
  const yy = s.slice(0, 2);
  const letters = s.match(/^\d{2}([A-Z]{2,3})/)?.[1];
  const branchName = letters ? NITW_BRANCH_CODES[letters] : null;
  const joinYear = 2000 + parseInt(yy, 10);
  const currentYear = new Date().getFullYear();
  const academicYear = Math.min(5, Math.max(1, currentYear - joinYear));
  return {
    year: branchName ? String(academicYear) : null,
    branch: branchName || null
  };
}

const ROLES = [
  { value: 'student', label: 'Student', icon: '🎓' },
  { value: 'doctor', label: 'Doctor', icon: '🩺' },
  { value: 'faculty', label: 'Faculty', icon: '👨‍🏫' },
  { value: 'pharmacy', label: 'Pharmacy', icon: '💊' },
  { value: 'other', label: 'Others', icon: '👤' }
];
const IMAGE_ACCEPT = 'image/jpeg,image/jpg,image/png,image/webp,image/gif,image/bmp';
const ALLOWED_DOMAINS = ['nitw.ac.in', 'student.nitw.ac.in', 'gmail.com'];

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: '', percent: 0 };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  return { score, label: labels[score], percent: (score / 5) * 100 };
}

function Register() {
  const [step, setStep] = useState(1);
  const [formStep, setFormStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'student', roleOther: '', rollNumber: '', year: '', branch: '',
    gender: '', age: '', phone: '', altPhone: '', bloodGroup: '', hostelName: '',
    hostelRoom: '', address: '', profileImage: null
  });
  const [otp, setOtp] = useState('');
  const [securityQuestion1, setSecurityQuestion1] = useState('');
  const [securityAnswer1, setSecurityAnswer1] = useState('');
  const [securityQuestion2, setSecurityQuestion2] = useState('');
  const [securityAnswer2, setSecurityAnswer2] = useState('');
  const [securityQuestions, setSecurityQuestions] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [animDirection, setAnimDirection] = useState('next');
  const navigate = useNavigate();

  useEffect(() => {
    if (step === 2) {
      authService.getSecurityQuestions().then((r) => setSecurityQuestions(r.data?.questions || [])).catch(() => setSecurityQuestions([]));
    }
  }, [step]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = { ...formData, [name]: value };
    if (name === 'rollNumber' && formData.role === 'student') {
      if (value.trim()) {
        const { year, branch } = parseNITWRollNumber(value);
        if (branch) next.branch = branch;
        if (year) next.year = year;
      } else {
        next.branch = '';
        next.year = '';
      }
    }
    setFormData(next);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setFormData({ ...formData, profileImage: file });
  };

  const [previewUrl, setPreviewUrl] = useState(null);
  useEffect(() => {
    if (formData.profileImage) {
      const url = URL.createObjectURL(formData.profileImage);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl(null);
  }, [formData.profileImage]);

  const emailValid = ALLOWED_DOMAINS.some((d) => formData.email.trim().toLowerCase().endsWith(`@${d}`));
  const pwStrength = getPasswordStrength(formData.password);

    const nextFormStep = () => {
    setAnimDirection('next');
    setError('');
    setFormStep((s) => Math.min(s + 1, 3));
  };

  const prevFormStep = () => {
    setAnimDirection('prev');
    setError('');
    setFormStep((s) => Math.max(s - 1, 1));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.role === 'other' && !formData.roleOther?.trim()) {
      setError('Please specify what category you fall under');
      return;
    }
    const email = formData.email.trim().toLowerCase();
    const validDomain = ALLOWED_DOMAINS.some((d) => email.endsWith(`@${d}`));
    if (!validDomain) {
      setError('Only university email (@nitw.ac.in, @student.nitw.ac.in) or Gmail (@gmail.com for testing) allowed');
      return;
    }
    setLoading(true);
    try {
      const data = new FormData();
      const payload = { ...formData, email };
      Object.entries(payload).forEach(([k, v]) => {
        if (v != null && v !== '') data.append(k, v instanceof File ? v : String(v));
      });
      await authService.register(data);
      setFormData((prev) => ({ ...prev, email }));
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    if (!securityQuestion1 || !securityAnswer1?.trim() || !securityQuestion2 || !securityAnswer2?.trim()) {
      setError('Please select both security questions and provide answers');
      return;
    }
    setLoading(true);
    try {
      await authService.verifyOTP(formData.email, otp, {
        securityQuestion1,
        securityAnswer1: securityAnswer1.trim(),
        securityQuestion2,
        securityAnswer2: securityAnswer2.trim()
      });
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const totalFormSteps = 3;
  const isLastFormStep = formStep === totalFormSteps;

  return (
    <div className="register-auth">
      <div className="register-brand">
        <Link to="/"><img src="/logo.png" alt="DocSync HMS Logo" className="hms-logo" /></Link>
        <p>Join DocSync Hospital Management System</p>
        <ul>
          <li>✔ Secure Patient Records</li>
          <li>✔ Real-time Doctor Availability</li>
          <li>✔ Emergency Response System</li>
          <li>✔ University Dispensary Integration</li>
        </ul>
      </div>

      <div className="register-form-panel">
        {step === 1 ? (
          <div className="register-form-card">
            <h2>Create Account</h2>
            <p className="subtitle">Use your university or Gmail email</p>

            {/* Progress Stepper */}
            <div className="form-stepper">
              {[1, 2, 3].map((s) => (
                <React.Fragment key={s}>
                  <div className={`stepper-dot ${formStep >= s ? 'active' : ''} ${formStep === s ? 'current' : ''}`}>
                    <span>{s}</span>
                  </div>
                  {s < 3 && <div className={`stepper-line ${formStep > s ? 'active' : ''}`} />}
                </React.Fragment>
              ))}
            </div>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={isLastFormStep ? handleRegister : (e) => { e.preventDefault(); nextFormStep(); }}>
              <div className={`form-step form-step-${formStep} anim-${animDirection}`}>
                {/* Step 1: Account */}
                {formStep === 1 && (
                  <div className="form-step-content">
                    <div className="form-group">
                      <label>Registering as</label>
                      <div className="role-selector">
                        {ROLES.map((r) => (
                          <label key={r.value} className={`role-option ${formData.role === r.value ? 'selected' : ''}`}>
                            <input type="radio" name="role" value={r.value} checked={formData.role === r.value} onChange={handleChange} />
                            <span className="role-icon">{r.icon}</span>
                            <span className="role-label">{r.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    {formData.role === 'other' && (
                      <div className="form-group">
                        <label htmlFor="reg-roleOther">What category do you fall under? <span className="required">*</span></label>
                        <input
                          id="reg-roleOther"
                          type="text"
                          name="roleOther"
                          placeholder="e.g. Staff, Contractor, Visitor, Relative of student..."
                          value={formData.roleOther}
                          onChange={handleChange}
                          required={formData.role === 'other'}
                        />
                      </div>
                    )}
                    <div className="form-group">
                      <label htmlFor="reg-name">Full Name</label>
                      <input id="reg-name" type="text" name="name" placeholder="Enter your full name" value={formData.name} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                      <label htmlFor="reg-email">Email <span className="hint">(University: @nitw.ac.in, @student.nitw.ac.in • Testing: @gmail.com)</span></label>
                      <div className="input-with-feedback">
                        <input
                          id="reg-email"
                          type="email"
                          name="email"
                          placeholder="you@student.nitw.ac.in or you@gmail.com"
                          value={formData.email}
                          onChange={handleChange}
                          className={formData.email ? (emailValid ? 'valid' : 'invalid') : ''}
                          required
                        />
                        {formData.email && <span className={`feedback-icon ${emailValid ? 'valid' : 'invalid'}`}>{emailValid ? '✓' : '!'}</span>}
                      </div>
                    </div>
                    <div className="form-group">
                      <label htmlFor="reg-password">Password</label>
                      <div className="password-field">
                        <input
                          id="reg-password"
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          placeholder="Min 6 characters"
                          value={formData.password}
                          onChange={handleChange}
                          required
                        />
                        <button type="button" className="toggle-pw" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                          {showPassword ? '🔐' : '🚪'}
                        </button>
                      </div>
                      {formData.password && (
                        <div className="password-strength">
                          <div className="strength-bar"><div className="strength-fill" style={{ width: `${pwStrength.percent}%` }} /></div>
                          <span className={`strength-label s${pwStrength.score}`}>{pwStrength.label}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 2: Role-specific details */}
                {formStep === 2 && (
                  <div className="form-step-content">
                    {/* Student: Roll, Year, Branch */}
                    {formData.role === 'student' && (
                      <>
                        <div className="form-group">
                          <label htmlFor="reg-rollNumber">Roll Number <span className="required">*</span></label>
                          <input id="reg-rollNumber" type="text" name="rollNumber" placeholder="e.g. 23CSB0A46 (YY+Branch+Section+Roll)" value={formData.rollNumber} onChange={handleChange} required />
                          <span className="hint" style={{ fontSize: '0.8rem', display: 'block', marginTop: '0.25rem' }}>Branch and year auto-filled from roll number</span>
                        </div>
                        <div className="form-row">
                          <div className="form-group">
                            <label htmlFor="reg-year">Year</label>
                            <select id="reg-year" name="year" value={formData.year} onChange={handleChange}>
                              <option value="">Select</option>
                              {[1, 2, 3, 4, 5].map((y) => <option key={y} value={y}>{y}</option>)}
                            </select>
                          </div>
                          <div className="form-group">
                            <label htmlFor="reg-branch">Branch</label>
                            <input id="reg-branch" type="text" name="branch" placeholder="e.g. CSE, ECE" value={formData.branch} onChange={handleChange} />
                          </div>
                        </div>
                      </>
                    )}
                    {/* Staff: Doctor, Faculty, Pharmacy - Employee ID only */}
                    {(formData.role === 'doctor' || formData.role === 'faculty' || formData.role === 'pharmacy') && (
                      <div className="form-group">
                        <label htmlFor="reg-staffId">Employee / Staff ID</label>
                        <input id="reg-staffId" type="text" name="rollNumber" placeholder="e.g. DOC001, FAC001 (optional)" value={formData.rollNumber} onChange={handleChange} />
                      </div>
                    )}
                    {/* Other - no academic fields */}
                    {formData.role === 'other' && (
                      <p className="muted" style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
                        Registering as: {formData.roleOther || '—'}
                      </p>
                    )}
                    {/* All roles: Gender, Age */}
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="reg-gender">Gender</label>
                        <select id="reg-gender" name="gender" value={formData.gender} onChange={handleChange}>
                          <option value="">Select</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label htmlFor="reg-age">Age</label>
                        <input id="reg-age" type="number" name="age" placeholder="Age" min="1" max="150" value={formData.age || ''} onChange={handleChange} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Contact & Residence (role-specific) */}
                {formStep === 3 && (
                  <div className="form-step-content">
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="reg-phone">Phone</label>
                        <input id="reg-phone" type="tel" name="phone" placeholder="10 digits" value={formData.phone} onChange={handleChange} maxLength={10} />
                      </div>
                      <div className="form-group">
                        <label htmlFor="reg-altPhone">Alternative Phone</label>
                        <input id="reg-altPhone" type="tel" name="altPhone" placeholder="10 digits" value={formData.altPhone} onChange={handleChange} maxLength={10} />
                      </div>
                    </div>
                    <div className="form-group">
                      <label htmlFor="reg-bloodGroup">Blood Group</label>
                      <select id="reg-bloodGroup" name="bloodGroup" value={formData.bloodGroup} onChange={handleChange}>
                        <option value="">Select</option>
                        {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                      </select>
                    </div>
                    {/* Hostel - only for students (on-campus) */}
                    {formData.role === 'student' && (
                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="reg-hostelName">Hostel Name</label>
                          <input id="reg-hostelName" type="text" name="hostelName" placeholder="e.g. MH, LH" value={formData.hostelName} onChange={handleChange} />
                        </div>
                        <div className="form-group">
                          <label htmlFor="reg-hostelRoom">Hostel Room</label>
                          <input id="reg-hostelRoom" type="text" name="hostelRoom" placeholder="Room number" value={formData.hostelRoom} onChange={handleChange} />
                        </div>
                      </div>
                    )}
                    <div className="form-group">
                      <label htmlFor="reg-address">Address</label>
                      <textarea id="reg-address" name="address" placeholder={formData.role === 'student' ? 'Permanent or hostel address' : 'Office / residence address'} value={formData.address} onChange={handleChange} rows={3} />
                    </div>
                    <div className="form-group">
                      <label>Profile Photo</label>
                      <div className="file-upload-zone">
                        <input
                          type="file"
                          name="profileImage"
                          accept={IMAGE_ACCEPT}
                          onChange={handleFileChange}
                          id="profileImage"
                          className="file-input-hidden"
                        />
                        <label htmlFor="profileImage" className="file-upload-label">
                          {previewUrl ? (
                            <div className="file-preview">
                              <img src={previewUrl} alt="Preview" />
                              <span className="file-name">{formData.profileImage?.name}</span>
                            </div>
                          ) : (
                            <>
                              <span className="upload-icon">📷</span>
                              <span>Drop or click to upload (jpeg, png, webp...)</span>
                            </>
                          )}
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="form-actions">
                {formStep > 1 ? (
                  <button type="button" className="btn-secondary" onClick={prevFormStep}>← Back</button>
                ) : (
                  <div />
                )}
                {isLastFormStep ? (
                  <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Sending OTP...' : 'Register'}
                  </button>
                ) : (
                  <button type="submit" className="btn-primary">Next →</button>
                )}
              </div>
            </form>

            <p className="form-footer">Already have an account? <Link to="/login">Login</Link></p>
          </div>
        ) : (
          <form onSubmit={handleVerifyOTP} className="otp-form">
            <h2>Verify Email & Set Security</h2>
            <p className="subtitle">Enter the OTP and choose security questions for password recovery</p>
            {error && <div className="error-message">{error}</div>}
            <p className="otp-notice">OTP sent to <strong>{formData.email}</strong></p>
            <label htmlFor="reg-otp" className="sr-only">OTP</label>
            <input
              id="reg-otp"
              type="text"
              className="otp-input"
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              maxLength={6}
              required
              autoFocus
            />
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label htmlFor="reg-secQ1">Security Question 1 <span className="required">*</span></label>
              <select id="reg-secQ1" className="form-select" value={securityQuestion1} onChange={(e) => setSecurityQuestion1(e.target.value)} required>
                <option value="">— Select —</option>
                {securityQuestions.map((q) => (
                  <option key={q.id} value={q.id}>{q.text}</option>
                ))}
              </select>
              <input
                id="reg-secA1"
                type="text"
                placeholder="Your answer"
                value={securityAnswer1}
                onChange={(e) => setSecurityAnswer1(e.target.value)}
                className="form-input"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-secQ2">Security Question 2 <span className="required">*</span></label>
              <select id="reg-secQ2" className="form-select" value={securityQuestion2} onChange={(e) => setSecurityQuestion2(e.target.value)} required>
                <option value="">— Select —</option>
                {securityQuestions.filter((q) => q.id !== securityQuestion1).map((q) => (
                  <option key={q.id} value={q.id}>{q.text}</option>
                ))}
              </select>
              <input
                id="reg-secA2"
                type="text"
                placeholder="Your answer"
                value={securityAnswer2}
                onChange={(e) => setSecurityAnswer2(e.target.value)}
                className="form-input"
                required
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify & Complete'}
            </button>
          </form>
        )}
      </div>
      <AmbulanceButton />
    </div>
  );
}

export default Register;
