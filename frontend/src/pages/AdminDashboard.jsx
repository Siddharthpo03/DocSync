import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { adminService, doctorService, medicineService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/Admin.css';

const SECTIONS = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'analytics', label: 'Analytics', icon: '📈' },
  { id: 'users', label: 'Users', icon: '👥' },
  { id: 'doctors', label: 'Doctors', icon: '🩺' },
  { id: 'appointments', label: 'Appointments', icon: '📅' },
  { id: 'prescriptions', label: 'Prescriptions', icon: '📋' },
  { id: 'medicines', label: 'Medicines', icon: '💊' },
  { id: 'pending', label: 'Pending Approvals', icon: '⏳' },
  { id: 'extensions', label: 'Extension Requests', icon: '📅' }
];

function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [section, setSection] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [doctors, setDoctors] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [pendingPhone, setPendingPhone] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [addDoctorForm, setAddDoctorForm] = useState({ userId: '', specialization: 'general' });
  const [addMedicineForm, setAddMedicineForm] = useState({ name: '', brand: '', quantity: 0, unit: 'tablet' });
  const [editMedicineForm, setEditMedicineForm] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [appointmentsTotal, setAppointmentsTotal] = useState(0);
  const [apptPage, setApptPage] = useState(1);
  const [apptFilters, setApptFilters] = useState({ dateFrom: '', dateTo: '', status: '', doctorId: '' });
  const [prescriptions, setPrescriptions] = useState([]);
  const [prescTotal, setPrescTotal] = useState(0);
  const [prescPage, setPrescPage] = useState(1);
  const [analytics, setAnalytics] = useState(null);
  const [activity, setActivity] = useState(null);
  const [extensionRequests, setExtensionRequests] = useState([]);
  const [importFile, setImportFile] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const [importLoading, setImportLoading] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchStats = async () => {
    try {
      const res = await adminService.getStats();
      setStats(res.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load stats', 'error');
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminService.listUsers({ search, role: roleFilter || undefined, page, limit: 15 });
      setUsers(res.data.users || []);
      setUsersTotal(res.data.total || 0);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load users', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await adminService.listDoctors();
      setDoctors(res.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load doctors', 'error');
    }
  };

  const fetchMedicines = async () => {
    try {
      const res = await medicineService.list();
      setMedicines(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load medicines', 'error');
    }
  };

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchStats();
  }, [user]);

  useEffect(() => {
    if (section === 'overview') {
      adminService.getActivity().then((r) => setActivity(r.data)).catch(() => setActivity(null));
    }
    if (section === 'analytics') {
      adminService.getAnalytics().then((r) => setAnalytics(r.data)).catch(() => setAnalytics(null));
    }
    if (section === 'users') fetchUsers();
    if (section === 'doctors' || section === 'appointments') fetchDoctors();
    if (section === 'medicines') fetchMedicines();
    if (section === 'pending') {
      adminService.listPendingPhone().then((r) => setPendingPhone(r.data || [])).catch(() => setPendingPhone([]));
    }
    if (section === 'extensions') {
      adminService.listExtensionRequests().then((r) => setExtensionRequests(r.data || [])).catch(() => setExtensionRequests([]));
    }
    if (section === 'appointments') fetchAppointments();
    if (section === 'prescriptions') fetchPrescriptions();
  }, [section, search, roleFilter, page, apptPage, apptFilters, prescPage]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = { page: apptPage, limit: 15 };
      if (apptFilters.dateFrom) params.dateFrom = apptFilters.dateFrom;
      if (apptFilters.dateTo) params.dateTo = apptFilters.dateTo;
      if (apptFilters.status) params.status = apptFilters.status;
      if (apptFilters.doctorId) params.doctorId = apptFilters.doctorId;
      const res = await adminService.listAppointments(params);
      setAppointments(res.data?.appointments || []);
      setAppointmentsTotal(res.data?.total || 0);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const res = await adminService.listPrescriptions({ page: prescPage, limit: 15 });
      setPrescriptions(res.data?.prescriptions || []);
      setPrescTotal(res.data?.total || 0);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUser = async (id) => {
    try {
      await adminService.toggleUserActive(id);
      showToast('User status updated');
      fetchUsers();
      fetchStats();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      await doctorService.create(addDoctorForm.userId, addDoctorForm.specialization, []);
      showToast('Doctor added successfully');
      setModal(null);
      setAddDoctorForm({ userId: '', specialization: 'general' });
      fetchDoctors();
      fetchStats();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add doctor', 'error');
    }
  };

  const handleAddMedicine = async (e) => {
    e.preventDefault();
    try {
      await medicineService.create(addMedicineForm);
      showToast('Medicine added');
      setModal(null);
      setAddMedicineForm({ name: '', brand: '', quantity: 0, unit: 'tablet' });
      fetchMedicines();
      fetchStats();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleDeleteMedicine = async (id) => {
    if (!window.confirm('Delete this medicine?')) return;
    try {
      await medicineService.delete(id);
      showToast('Medicine deleted');
      fetchMedicines();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleApprovePhone = async (id) => {
    try {
      await adminService.approvePhoneChange(id);
      showToast('Phone change approved');
      fetchUsers();
      fetchStats();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleRejectPhone = async (id) => {
    try {
      await adminService.rejectPhoneChange(id);
      showToast('Phone change rejected');
      fetchUsers();
      fetchStats();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleApproveExtension = async (id) => {
    try {
      await adminService.approveExtension(id);
      showToast('Extension approved');
      setExtensionRequests((prev) => prev.filter((r) => r.id !== id));
      fetchStats();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleRejectExtension = async (id) => {
    try {
      await adminService.rejectExtension(id);
      showToast('Extension rejected');
      setExtensionRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleSetDoctorAvailability = async (doctorId, online, slots) => {
    try {
      await adminService.setDoctorAvailability(doctorId, online, slots);
      showToast('Doctor availability updated');
      fetchDoctors();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleUpdateAppointmentStatus = async (id, status) => {
    try {
      await adminService.updateAppointmentStatus(id, status);
      showToast('Appointment updated');
      fetchAppointments();
      fetchStats();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const handleEditMedicine = async (e) => {
    e.preventDefault();
    if (!editMedicineForm) return;
    try {
      await medicineService.update(editMedicineForm.id, {
        name: editMedicineForm.name,
        brand: editMedicineForm.brand,
        quantity: parseInt(editMedicineForm.quantity) || 0,
        unit: editMedicineForm.unit
      });
      showToast('Medicine updated');
      setModal(null);
      setEditMedicineForm(null);
      fetchMedicines();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    }
  };

  const exportUsersCSV = async () => {
    try {
      const res = await adminService.listUsers({ limit: 10000 });
      const allUsers = res.data?.users || [];
      const headers = ['Name', 'Email', 'Role', 'Roll Number', 'Phone', 'Year', 'Branch', 'Gender', 'Age', 'Blood Group', 'Hostel Name', 'Hostel Room', 'Address'];
      const rows = allUsers.map((u) => [
        u.name,
        u.email,
        u.role,
        u.rollNumber || '',
        u.phone || '',
        u.year || '',
        u.branch || '',
        u.gender || '',
        u.age || '',
        u.bloodGroup || '',
        u.hostelName || '',
        u.hostelRoom || '',
        u.address || ''
      ]);
      const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `docsync-users-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${allUsers.length} users`);
    } catch (err) {
      showToast('Export failed', 'error');
    }
  };

  const downloadImportTemplate = () => {
    const headers = ['Name', 'Email', 'Role', 'Roll Number', 'Phone', 'Year', 'Branch', 'Gender', 'Age', 'Blood Group', 'Hostel Name', 'Hostel Room', 'Address'];
    const example = ['John Doe', 'john@student.nitw.ac.in', 'student', '22CS1234', '9876543210', '2', 'CSE', 'Male', '20', 'O+', 'MH', 'A-101', ''];
    const csv = [headers.join(','), example.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'docsync-import-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCSV = async (e) => {
    e.preventDefault();
    if (!importFile) {
      showToast('Please select a CSV file', 'error');
      return;
    }
    setImportLoading(true);
    setImportResult(null);
    try {
      const res = await adminService.importUsersCSV(importFile);
      setImportResult(res.data);
      showToast(res.data?.message || 'Import complete');
      fetchUsers();
      fetchStats();
      setImportFile(null);
    } catch (err) {
      showToast(err.response?.data?.message || 'Import failed', 'error');
      setImportResult(null);
    } finally {
      setImportLoading(false);
    }
  };

  const usersNeedingApproval = pendingPhone;
  const doctorCandidates = users.filter((u) => u.role === 'doctor' && !doctors.some((d) => d.userId === u.id));

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="admin-with-header">
      <Header />
    <div className="admin-layout">
      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => { if (e.key === 'Escape') setSidebarOpen(false); }}
          role="button"
          tabIndex={0}
          aria-label="Close menu"
        />
      )}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <div className="admin-sidebar-logo">🏥</div>
          <span className="admin-sidebar-title">DocSync Admin</span>
        </div>
        <nav className="admin-sidebar-nav">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              className={`admin-nav-item ${section === s.id ? 'active' : ''}`}
              onClick={() => { setSection(s.id); setSidebarOpen(false); }}
            >
              <span className="admin-nav-icon">{s.icon}</span>
              <span>{s.label}</span>
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <span className="admin-secure-badge">🔒</span>
          <span>Secure Admin Panel</span>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label="Toggle menu"
            >
              ☰
            </button>
            <h1>{SECTIONS.find((s) => s.id === section)?.label || 'Admin'}</h1>
          </div>
          <div className="admin-topbar-actions">
            <div className="admin-user-badge">
              <span>🛡️</span>
              <span>{user.name}</span>
            </div>
          </div>
        </div>

        <div className="admin-content">
          {section === 'overview' && (
            <>
              <div className="admin-welcome">
                <p>Welcome back, {user?.name}. Here&apos;s a quick overview of your platform.</p>
              </div>
              <div className="admin-stats">
                <div className="admin-stat-card">
                  <div className="admin-stat-icon">👥</div>
                  <div className="admin-stat-value">{stats?.users ?? '—'}</div>
                  <div className="admin-stat-label">Total Users</div>
                </div>
                <div className="admin-stat-card">
                  <div className="admin-stat-icon">🩺</div>
                  <div className="admin-stat-value">{stats?.doctors ?? '—'}</div>
                  <div className="admin-stat-label">Doctors</div>
                </div>
                <div className="admin-stat-card">
                  <div className="admin-stat-icon">📅</div>
                  <div className="admin-stat-value">{stats?.todayAppts ?? '—'}</div>
                  <div className="admin-stat-label">Today&apos;s Appointments</div>
                </div>
                <div className="admin-stat-card">
                  <div className="admin-stat-icon">💊</div>
                  <div className="admin-stat-value">{stats?.medicines ?? '—'}</div>
                  <div className="admin-stat-label">Medicines</div>
                </div>
                <div className={`admin-stat-card ${(stats?.lowStock || 0) > 0 ? 'warning' : ''}`}>
                  <div className="admin-stat-icon">⚠️</div>
                  <div className="admin-stat-value">{stats?.lowStock ?? '—'}</div>
                  <div className="admin-stat-label">Low Stock (≤10)</div>
                </div>
                <div className={`admin-stat-card ${(stats?.pendingPhone || 0) > 0 ? 'danger' : ''}`}>
                  <div className="admin-stat-icon">📞</div>
                  <div className="admin-stat-value">{stats?.pendingPhone ?? '—'}</div>
                  <div className="admin-stat-label">Pending Phone Approvals</div>
                </div>
              </div>
              <div className="admin-overview-grid">
                <div className="admin-card admin-activity-card">
                  <h3 className="admin-card-title">Recent Activity</h3>
                  <div className="admin-activity-list">
                    {activity?.recentAppointments?.length ? (
                      activity.recentAppointments.slice(0, 5).map((a) => (
                        <div key={a.id} className="admin-activity-item">
                          <span className="admin-activity-icon">📅</span>
                          <div>
                            <strong>{a.student?.name || 'Patient'}</strong> ↔ Dr. {a.Doctor?.User?.name || '—'}
                            <span className="admin-activity-meta">{new Date(a.datetime).toLocaleString()}</span>
                          </div>
                          <span className={`admin-role-badge ${a.status}`}>{a.status}</span>
                        </div>
                      ))
                    ) : (
                      <p className="admin-activity-empty">No recent appointments</p>
                    )}
                  </div>
                </div>
                <div className="admin-card admin-activity-card">
                  <h3 className="admin-card-title">New Registrations</h3>
                  <div className="admin-activity-list">
                    {activity?.recentUsers?.length ? (
                      activity.recentUsers.slice(0, 5).map((u) => (
                        <div key={u.id} className="admin-activity-item">
                          <span className="admin-activity-icon">👤</span>
                          <div>
                            <strong>{u.name}</strong>
                            <span className="admin-activity-meta">{u.email} · {u.role}</span>
                          </div>
                          <span className={`admin-role-badge ${u.role}`}>{u.role}</span>
                        </div>
                      ))
                    ) : (
                      <p className="admin-activity-empty">No recent registrations</p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {section === 'analytics' && (
            <div className="admin-analytics">
              <div className="admin-card">
                <h2 className="admin-card-title">Appointment Trend (Last 7 Days)</h2>
                <div className="admin-chart-container">
                  {analytics?.appointmentTrend?.length ? (
                    <div className="admin-bar-chart">
                      {analytics.appointmentTrend.map((d) => (
                        <div key={d.date} className="admin-chart-bar-wrap">
                          <div
                            className="admin-chart-bar"
                            style={{
                              height: `${Math.max(5, (d.count / Math.max(1, Math.max(...analytics.appointmentTrend.map((x) => x.count)))) * 100)}%`
                            }}
                            title={`${d.label}: ${d.count}`}
                          />
                          <span className="admin-chart-label">{d.label}</span>
                          <span className="admin-chart-value">{d.count}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="admin-loading"><div className="admin-spinner" /><span>Loading analytics...</span></div>
                  )}
                </div>
              </div>
              <div className="admin-analytics-cards">
                <div className="admin-stat-card">
                  <div className="admin-stat-icon">📊</div>
                  <div className="admin-stat-value">{analytics?.totalAppointments ?? '—'}</div>
                  <div className="admin-stat-label">Total Appointments</div>
                </div>
                <div className="admin-stat-card">
                  <div className="admin-stat-icon">✅</div>
                  <div className="admin-stat-value">{analytics?.completedAppts ?? '—'}</div>
                  <div className="admin-stat-label">Completed</div>
                </div>
                <div className="admin-stat-card">
                  <div className="admin-stat-icon">%</div>
                  <div className="admin-stat-value">{analytics?.completedRate ?? '—'}%</div>
                  <div className="admin-stat-label">Completion Rate</div>
                </div>
              </div>
              <div className="admin-card">
                <h2 className="admin-card-title">Users by Role</h2>
                <div className="admin-role-chart">
                  {analytics?.usersByRole && Object.entries(analytics.usersByRole).map(([role, count]) => (
                    <div key={role} className="admin-role-chart-item">
                      <span className={`admin-role-badge ${role}`}>{role}</span>
                      <div className="admin-role-chart-bar-wrap">
                        <div
                          className="admin-role-chart-bar"
                          style={{
                            width: `${(count / Math.max(1, Object.values(analytics.usersByRole).reduce((a, b) => a + b, 0))) * 100}%`
                          }}
                        />
                      </div>
                      <span className="admin-role-chart-count">{count}</span>
                    </div>
                  ))}
                  {(!analytics?.usersByRole || Object.keys(analytics.usersByRole).length === 0) && (
                    <p className="admin-activity-empty">No data</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {section === 'users' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">User Management</h2>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button type="button" className="admin-btn admin-btn-secondary" onClick={exportUsersCSV}>Export CSV</button>
                  <button type="button" className="admin-btn admin-btn-secondary" onClick={() => { setModal('importCSV'); setImportResult(null); setImportFile(null); }}>Import CSV</button>
                  <input
                    type="text"
                    className="admin-input"
                    placeholder="Search name, email, roll..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    style={{ maxWidth: 240 }}
                  />
                  <select
                    className="admin-select"
                    value={roleFilter}
                    onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
                  >
                    <option value="">All roles</option>
                    <option value="student">Student</option>
                    <option value="doctor">Doctor</option>
                    <option value="faculty">Faculty</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="admin-table-wrap">
                {loading ? (
                  <div className="admin-loading">
                    <div className="admin-spinner" />
                    <span>Loading users...</span>
                  </div>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Phone Request</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td>{u.name}</td>
                          <td>{u.email}</td>
                          <td><span className={`admin-role-badge ${u.role}`}>{u.role}</span></td>
                          <td>
                            <span className={`admin-status-dot ${u.isActive ? '' : 'inactive'}`}>
                              {u.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td>
                            {u.requestedPhone ? (
                              <span style={{ color: 'var(--admin-warning)' }}>{u.requestedPhone}</span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td>
                            {u.role !== 'admin' && (
                              <button
                                className={`admin-btn admin-btn-sm ${u.isActive ? 'admin-btn-danger' : 'admin-btn-primary'}`}
                                onClick={() => handleToggleUser(u.id)}
                              >
                                {u.isActive ? 'Deactivate' : 'Activate'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              {usersTotal > 15 && (
                <div style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="admin-stat-label">Page {page} of {Math.ceil(usersTotal / 15)}</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="admin-btn admin-btn-sm admin-btn-secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
                    <button className="admin-btn admin-btn-sm admin-btn-secondary" disabled={page >= Math.ceil(usersTotal / 15)} onClick={() => setPage((p) => p + 1)}>Next</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {section === 'doctors' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">Doctors</h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className="admin-btn admin-btn-secondary"
                    onClick={async () => {
                      try {
                        const r = await adminService.syncDoctors();
                        showToast(r.data?.message || 'Doctors synced');
                        fetchDoctors();
                        fetchStats();
                      } catch (e) {
                        const status = e.response?.status;
                        const msg = e.response?.data?.message;
                        let text = msg || 'Sync failed';
                        if (status === 401) text = 'Please log in again';
                        else if (status === 403) text = 'Admin access required';
                        else if (!e.response) text = 'Could not reach server. Is the backend running?';
                        showToast(text, 'error');
                      }
                    }}
                  >
                    Sync Registered Doctors
                  </button>
                  <button className="admin-btn admin-btn-primary" onClick={() => setModal('addDoctor')}>
                    + Add Doctor
                  </button>
                </div>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Email</th>
                      <th>Specialization</th>
                      <th>User Status</th>
                      <th>Availability</th>
                      <th>Admin Override</th>
                    </tr>
                  </thead>
                  <tbody>
                    {doctors.map((d) => (
                      <tr key={d.id}>
                        <td>{d.User?.name || '—'}</td>
                        <td>{d.User?.email || '—'}</td>
                        <td><span className="admin-role-badge doctor">{d.specialization}</span></td>
                        <td><span className={`admin-status-dot ${d.User?.isActive ? '' : 'inactive'}`}>{d.User?.isActive ? 'Active' : 'Inactive'}</span></td>
                        <td><span className={`admin-status-dot ${d.online ? '' : 'inactive'}`}>{d.online ? 'Online' : 'Offline'}</span></td>
                        <td>
                          <button
                            className={`admin-btn admin-btn-sm ${d.online ? 'admin-btn-danger' : 'admin-btn-primary'}`}
                            onClick={() => handleSetDoctorAvailability(d.id, !d.online, d.slots)}
                          >
                            {d.online ? 'Set Offline' : 'Set Online'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'appointments' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">All Appointments</h2>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <input type="date" className="admin-input" style={{ maxWidth: 140 }} value={apptFilters.dateFrom} onChange={(e) => { setApptFilters((f) => ({ ...f, dateFrom: e.target.value })); setApptPage(1); }} />
                  <input type="date" className="admin-input" style={{ maxWidth: 140 }} value={apptFilters.dateTo} onChange={(e) => { setApptFilters((f) => ({ ...f, dateTo: e.target.value })); setApptPage(1); }} />
                  <select className="admin-select" style={{ maxWidth: 120 }} value={apptFilters.status} onChange={(e) => { setApptFilters((f) => ({ ...f, status: e.target.value })); setApptPage(1); }}>
                    <option value="">All status</option>
                    <option value="booked">Booked</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <select className="admin-select" style={{ maxWidth: 180 }} value={apptFilters.doctorId} onChange={(e) => { setApptFilters((f) => ({ ...f, doctorId: e.target.value })); setApptPage(1); }}>
                    <option value="">All doctors</option>
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>{d.User?.name || '—'}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="admin-table-wrap">
                {loading ? (
                  <div className="admin-loading"><div className="admin-spinner" /><span>Loading...</span></div>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Doctor</th>
                        <th>Date & Time</th>
                        <th>Mode</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((a) => (
                        <tr key={a.id}>
                          <td>{a.student?.name || '—'}<br /><span className="admin-muted-text">{a.student?.rollNumber || a.student?.email}</span></td>
                          <td>Dr. {a.Doctor?.User?.name || '—'}</td>
                          <td>{new Date(a.datetime).toLocaleString()}</td>
                          <td>{a.mode || '—'}</td>
                          <td><span className={`admin-role-badge ${a.status}`}>{a.status}</span></td>
                          <td>
                            {a.status === 'booked' && (
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button className="admin-btn admin-btn-sm admin-btn-primary" onClick={() => handleUpdateAppointmentStatus(a.id, 'completed')}>Complete</button>
                                <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => handleUpdateAppointmentStatus(a.id, 'cancelled')}>Cancel</button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              {appointmentsTotal > 15 && (
                <div style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="admin-stat-label">Page {apptPage} of {Math.ceil(appointmentsTotal / 15)}</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="admin-btn admin-btn-sm admin-btn-secondary" disabled={apptPage <= 1} onClick={() => setApptPage((p) => p - 1)}>Previous</button>
                    <button className="admin-btn admin-btn-sm admin-btn-secondary" disabled={apptPage >= Math.ceil(appointmentsTotal / 15)} onClick={() => setApptPage((p) => p + 1)}>Next</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {section === 'prescriptions' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">All Prescriptions</h2>
              </div>
              <div className="admin-table-wrap">
                {loading ? (
                  <div className="admin-loading"><div className="admin-spinner" /><span>Loading...</span></div>
                ) : prescriptions.length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="admin-empty-icon">📋</span>
                    <p>No prescriptions found</p>
                  </div>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Doctor</th>
                        <th>Date</th>
                        <th>Medicines</th>
                        <th>Pharmacy</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prescriptions.map((p) => (
                        <tr key={p.id}>
                          <td>{p.student?.name || '—'}<br /><span className="admin-muted-text">{p.student?.rollNumber || p.student?.email}</span></td>
                          <td>Dr. {p.doctor?.name || '—'}</td>
                          <td>{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—'}</td>
                          <td>{(p.medicines || []).length} item(s)</td>
                          <td>{p.sentToPharmacy ? <span className="admin-role-badge doctor">Sent</span> : <span className="admin-role-badge">Pending</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              {prescTotal > 15 && (
                <div style={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="admin-stat-label">Page {prescPage} of {Math.ceil(prescTotal / 15)}</span>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="admin-btn admin-btn-sm admin-btn-secondary" disabled={prescPage <= 1} onClick={() => setPrescPage((p) => p - 1)}>Previous</button>
                    <button className="admin-btn admin-btn-sm admin-btn-secondary" disabled={prescPage >= Math.ceil(prescTotal / 15)} onClick={() => setPrescPage((p) => p + 1)}>Next</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {section === 'medicines' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">Medicine Inventory</h2>
                <button className="admin-btn admin-btn-primary" onClick={() => setModal('addMedicine')}>
                  + Add Medicine
                </button>
              </div>
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Brand</th>
                      <th>Quantity</th>
                      <th>Unit</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {medicines.map((m) => (
                      <tr key={m.id}>
                        <td>{m.name}</td>
                        <td>{m.brand || '—'}</td>
                        <td><span className={m.quantity <= 10 ? 'admin-role-badge danger' : ''}>{m.quantity}</span></td>
                        <td>{m.unit || '—'}</td>
                        <td>
                          <button className="admin-btn admin-btn-sm admin-btn-secondary" onClick={() => { setEditMedicineForm({ ...m }); setModal('editMedicine'); }}>Edit</button>
                          <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => handleDeleteMedicine(m.id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'extensions' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">Account Extension Requests</h2>
              </div>
              <div className="admin-table-wrap">
                {extensionRequests.length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="admin-empty-icon">✓</span>
                    <p>No pending extension requests</p>
                  </div>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Account Expiry</th>
                        <th>Requested At</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {extensionRequests.map((r) => (
                        <tr key={r.id}>
                          <td>{r.User?.name || '—'}</td>
                          <td>{r.User?.email || '—'}</td>
                          <td><span className={`admin-role-badge ${r.User?.role}`}>{r.User?.role}</span></td>
                          <td>{r.User?.accountExpiry ? new Date(r.User.accountExpiry).toLocaleDateString() : '—'}</td>
                          <td>{r.requestedAt ? new Date(r.requestedAt).toLocaleString() : '—'}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button className="admin-btn admin-btn-sm admin-btn-primary" onClick={() => handleApproveExtension(r.id)}>Approve</button>
                              <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => handleRejectExtension(r.id)}>Reject</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {section === 'pending' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">Phone Change Requests</h2>
              </div>
              <div className="admin-table-wrap">
                {usersNeedingApproval.length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="admin-empty-icon">✓</span>
                    <p>No pending phone change requests</p>
                    <span className="admin-empty-hint">All caught up!</span>
                  </div>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Email</th>
                        <th>Requested Phone</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersNeedingApproval.map((u) => (
                        <tr key={u.id}>
                          <td>{u.name}</td>
                          <td>{u.email}</td>
                          <td>{u.requestedPhone}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button className="admin-btn admin-btn-sm admin-btn-primary" onClick={() => handleApprovePhone(u.id)}>Approve</button>
                              <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => handleRejectPhone(u.id)}>Reject</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Import CSV Modal */}
      {modal === 'importCSV' && (
        <div className="admin-modal-overlay" onClick={() => setModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">Import University Data (CSV)</h3>
              <button className="admin-modal-close" onClick={() => setModal(null)}>×</button>
            </div>
            <form onSubmit={handleImportCSV}>
              <div className="admin-modal-body">
                <p style={{ fontSize: '0.9rem', color: 'var(--admin-muted)', marginBottom: '1rem' }}>
                  Upload a CSV with existing university users. Required columns: <strong>Name</strong>, <strong>Email</strong> (must be @nitw.ac.in or @student.nitw.ac.in), <strong>Role</strong> (student/doctor/faculty/other). Optional: Roll Number, Phone, Year, Branch, Gender, Age, Blood Group, Hostel Name, Hostel Room, Address.
                </p>
                <p style={{ fontSize: '0.85rem', color: 'var(--admin-muted)', marginBottom: '1rem' }}>
                  Imported users get a temporary password: <strong>TempPass@123</strong>. They should use &quot;Forgot Password&quot; to set their own.
                </p>
                <div className="admin-form-group">
                  <button type="button" className="admin-btn admin-btn-secondary" onClick={downloadImportTemplate} style={{ marginBottom: '0.75rem' }}>
                    📥 Download Template
                  </button>
                </div>
                <div className="admin-form-group">
                  <label>Select CSV file</label>
                  <input
                    type="file"
                    accept=".csv"
                    className="admin-input"
                    onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                  />
                  {importFile && <span style={{ fontSize: '0.85rem', color: 'var(--admin-muted)' }}>{importFile.name}</span>}
                </div>
                {importResult && (
                  <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--admin-bg)', borderRadius: 8, fontSize: '0.9rem' }}>
                    <p><strong>Result:</strong> {importResult.message}</p>
                    {importResult.errors?.length > 0 && (
                      <details style={{ marginTop: '0.5rem' }}>
                        <summary>Errors (first 20)</summary>
                        <ul style={{ margin: '0.5rem 0 0 1rem', maxHeight: 120, overflow: 'auto' }}>
                          {importResult.errors.map((err, i) => <li key={i}>{err}</li>)}
                        </ul>
                      </details>
                    )}
                  </div>
                )}
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setModal(null)}>Close</button>
                <button type="submit" className="admin-btn admin-btn-primary" disabled={!importFile || importLoading}>
                  {importLoading ? 'Importing...' : 'Import'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Doctor Modal */}
      {modal === 'addDoctor' && (
        <div className="admin-modal-overlay" onClick={() => setModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">Add Doctor</h3>
              <button className="admin-modal-close" onClick={() => setModal(null)}>×</button>
            </div>
            <form onSubmit={handleAddDoctor}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label>Select User (doctor role)</label>
                  <select
                    className="admin-input"
                    value={addDoctorForm.userId}
                    onChange={(e) => setAddDoctorForm((f) => ({ ...f, userId: e.target.value }))}
                    required
                  >
                    <option value="">— Choose user —</option>
                    {doctorCandidates.map((u) => (
                      <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                    ))}
                  </select>
                  {doctorCandidates.length === 0 && <p style={{ fontSize: '0.85rem', color: 'var(--admin-muted)', marginTop: '0.5rem' }}>No doctor-role users without a profile. Register as doctor first.</p>}
                </div>
                <div className="admin-form-group">
                  <label>Specialization</label>
                  <select
                    className="admin-input"
                    value={addDoctorForm.specialization}
                    onChange={(e) => setAddDoctorForm((f) => ({ ...f, specialization: e.target.value }))}
                  >
                    <option value="general">General</option>
                    <option value="cardiology">Cardiology</option>
                    <option value="ortho">Orthopedics</option>
                    <option value="dermat">Dermatology</option>
                  </select>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary">Add Doctor</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Medicine Modal */}
      {modal === 'editMedicine' && editMedicineForm && (
        <div className="admin-modal-overlay" onClick={() => { setModal(null); setEditMedicineForm(null); }}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">Edit Medicine</h3>
              <button className="admin-modal-close" onClick={() => { setModal(null); setEditMedicineForm(null); }}>×</button>
            </div>
            <form onSubmit={handleEditMedicine}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label>Name</label>
                  <input className="admin-input" value={editMedicineForm.name} onChange={(e) => setEditMedicineForm((f) => ({ ...f, name: e.target.value }))} required />
                </div>
                <div className="admin-form-group">
                  <label>Brand</label>
                  <input className="admin-input" value={editMedicineForm.brand || ''} onChange={(e) => setEditMedicineForm((f) => ({ ...f, brand: e.target.value }))} />
                </div>
                <div className="admin-form-group">
                  <label>Quantity</label>
                  <input type="number" min="0" className="admin-input" value={editMedicineForm.quantity} onChange={(e) => setEditMedicineForm((f) => ({ ...f, quantity: e.target.value }))} />
                </div>
                <div className="admin-form-group">
                  <label>Unit</label>
                  <select className="admin-input" value={editMedicineForm.unit || 'tablet'} onChange={(e) => setEditMedicineForm((f) => ({ ...f, unit: e.target.value }))}>
                    <option value="tablet">Tablet</option>
                    <option value="capsule">Capsule</option>
                    <option value="syrup">Syrup</option>
                    <option value="injection">Injection</option>
                  </select>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => { setModal(null); setEditMedicineForm(null); }}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Medicine Modal */}
      {modal === 'addMedicine' && (
        <div className="admin-modal-overlay" onClick={() => setModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">Add Medicine</h3>
              <button className="admin-modal-close" onClick={() => setModal(null)}>×</button>
            </div>
            <form onSubmit={handleAddMedicine}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label>Name</label>
                  <input className="admin-input" value={addMedicineForm.name} onChange={(e) => setAddMedicineForm((f) => ({ ...f, name: e.target.value }))} required />
                </div>
                <div className="admin-form-group">
                  <label>Brand</label>
                  <input className="admin-input" value={addMedicineForm.brand} onChange={(e) => setAddMedicineForm((f) => ({ ...f, brand: e.target.value }))} />
                </div>
                <div className="admin-form-group">
                  <label>Quantity</label>
                  <input type="number" min="0" className="admin-input" value={addMedicineForm.quantity} onChange={(e) => setAddMedicineForm((f) => ({ ...f, quantity: parseInt(e.target.value) || 0 }))} />
                </div>
                <div className="admin-form-group">
                  <label>Unit</label>
                  <select className="admin-input" value={addMedicineForm.unit} onChange={(e) => setAddMedicineForm((f) => ({ ...f, unit: e.target.value }))}>
                    <option value="tablet">Tablet</option>
                    <option value="capsule">Capsule</option>
                    <option value="syrup">Syrup</option>
                    <option value="injection">Injection</option>
                  </select>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary">Add Medicine</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className={`admin-toast ${toast.type}`}>
          {toast.type === 'success' && '✓'}
          {toast.type === 'error' && '✕'}
          {toast.message}
        </div>
      )}
      <AmbulanceButton />
    </div>
    </div>
  );
}

export default AdminDashboard;
