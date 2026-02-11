import React from 'react';
import { useParams, useNavigate, Navigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { MOCK_USERS, MOCK_PROFILES } from '../utils/mockData';
import StudentDashboard from './StudentDashboard.jsx';
import DoctorDashboard from './DoctorDashboard.jsx';
import FacultyDashboard from './FacultyDashboard.jsx';
import OtherDashboard from './OtherDashboard.jsx';

const VALID_ROLES = ['student', 'doctor', 'faculty', 'other'];
const DASHBOARDS = {
  student: StudentDashboard,
  doctor: DoctorDashboard,
  faculty: FacultyDashboard,
  other: OtherDashboard
};

function PreviewAuthProvider({ children, user }) {
  const navigate = useNavigate();
  const value = {
    user,
    token: null,
    login: () => {},
    logout: () => navigate('/'),
    isPreview: true
  };
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

function PreviewDashboard() {
  const { role } = useParams();
  if (!VALID_ROLES.includes(role)) return <Navigate to="/" replace />;

  const mockUser = MOCK_USERS[role];
  const mockProfile = MOCK_PROFILES[role];
  const Dashboard = DASHBOARDS[role];

  return (
    <PreviewAuthProvider user={mockUser}>
      <div className="preview-banner">
        <span>Preview mode — viewing as {role}</span>
        <div className="preview-switcher">
          {VALID_ROLES.map((r) => (
            <Link key={r} to={`/preview/${r}`} className={r === role ? 'active' : ''}>
              {r}
            </Link>
          ))}
        </div>
        <Link to="/">Exit preview</Link>
      </div>
      <Dashboard previewData={{ user: mockUser, profile: mockProfile }} />
    </PreviewAuthProvider>
  );
}

export default PreviewDashboard;
