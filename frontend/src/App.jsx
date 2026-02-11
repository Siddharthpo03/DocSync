import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext.jsx';
import { getDashboardPath } from './utils/dashboard';
import LandingPage from './pages/LandingPage.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import DoctorDashboard from './pages/DoctorDashboard.jsx';
import FacultyDashboard from './pages/FacultyDashboard.jsx';
import OtherDashboard from './pages/OtherDashboard.jsx';
import PreviewDashboard from './pages/PreviewDashboard.jsx';
import BookAppointment from './pages/BookAppointment.jsx';
import ViewPrescriptions from './pages/ViewPrescriptions.jsx';
import MedicalCertificates from './pages/MedicalCertificates.jsx';
import EditProfile from './pages/EditProfile.jsx';
import ViewAppointments from './pages/ViewAppointments.jsx';
import SetAvailability from './pages/SetAvailability.jsx';
import WritePrescription from './pages/WritePrescription.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import NotFound from './pages/NotFound.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminRoute from './components/AdminRoute.jsx';

function DashboardRedirect() {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" />;
  return <Navigate to={getDashboardPath(user.role)} replace />;
}

function AppContent() {
  const { user } = useContext(AuthContext);

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={getDashboardPath(user.role)} replace /> : <LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/preview/:role" element={<PreviewDashboard />} />
      <Route path="/dashboard" element={<DashboardRedirect />} />
      <Route path="/dashboard/student" element={
        <ProtectedRoute user={user}>
          <StudentDashboard />
        </ProtectedRoute>
      } />
      <Route path="/dashboard/doctor" element={
        <ProtectedRoute user={user}>
          <DoctorDashboard />
        </ProtectedRoute>
      } />
      <Route path="/dashboard/faculty" element={
        <ProtectedRoute user={user}>
          <FacultyDashboard />
        </ProtectedRoute>
      } />
      <Route path="/dashboard/other" element={
        <ProtectedRoute user={user}>
          <OtherDashboard />
        </ProtectedRoute>
      } />
      <Route path="/dashboard/admin" element={
        <AdminRoute user={user}>
          <AdminDashboard />
        </AdminRoute>
      } />
      <Route path="/appointments/book" element={
        <ProtectedRoute user={user}>
          <BookAppointment />
        </ProtectedRoute>
      } />
      <Route path="/prescriptions" element={
        <ProtectedRoute user={user}>
          <ViewPrescriptions />
        </ProtectedRoute>
      } />
      <Route path="/certificates" element={
        <ProtectedRoute user={user}>
          <MedicalCertificates />
        </ProtectedRoute>
      } />
      <Route path="/profile/edit" element={
        <ProtectedRoute user={user}>
          <EditProfile />
        </ProtectedRoute>
      } />
      <Route path="/dashboard/doctor/appointments" element={
        <ProtectedRoute user={user}>
          <ViewAppointments />
        </ProtectedRoute>
      } />
      <Route path="/dashboard/doctor/availability" element={
        <ProtectedRoute user={user}>
          <SetAvailability />
        </ProtectedRoute>
      } />
      <Route path="/dashboard/doctor/prescriptions/write" element={
        <ProtectedRoute user={user}>
          <WritePrescription />
        </ProtectedRoute>
      } />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
