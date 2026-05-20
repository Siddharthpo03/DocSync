import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { adminService, doctorService, medicineService, certificateService, ambulanceService } from '../services/api';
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
  { id: 'extensions', label: 'Extension Requests', icon: '🔄' },
  { id: 'referrals', label: 'Referrals', icon: '🏥' },
  { id: 'certificates', label: 'Certificates', icon: '📜' },
  { id: 'ambulance', label: 'Ambulance', icon: '🚑' }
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
  const [sectionLoading, setSectionLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [searchDebounced, setSearchDebounced] = useState('');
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
  const [referrals, setReferrals] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [certSending, setCertSending] = useState(null);
  const [importFile, setImportFile] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const [importLoading, setImportLoading] = useState(false);
  const [confirmDeleteMedicine, setConfirmDeleteMedicine] = useState(null);
  const [ambulanceRequests, setAmbulanceRequests] = useState([]);
  const [ambulanceTotal, setAmbulanceTotal] = useState(0);
  const [ambulanceStats, setAmbulanceStats] = useState(null);
  const [ambPage, setAmbPage] = useState(1);
  const [ambFilter, setAmbFilter] = useState('');
  const [ambStatusModal, setAmbStatusModal] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState(null);
  const [syncDone, setSyncDone] = useState(false);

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
    setSectionLoading(true);
    try {
      const res = await adminService.listUsers({ search: searchDebounced, role: roleFilter || undefined, page, limit: 15 });
      setUsers(res.data.users || []);
      setUsersTotal(res.data.total || 0);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load users', 'error');
    } finally {
      setSectionLoading(false);
    }
  };

  const fetchDoctors = async () => {
    setSectionLoading(true);
    try {
      const res = await adminService.listDoctors();
      setDoctors(res.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load doctors', 'error');
    } finally {
      setSectionLoading(false);
    }
  };

  const fetchMedicines = async () => {
    setSectionLoading(true);
    try {
      const res = await medicineService.list();
      setMedicines(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load medicines', 'error');
    } finally {
      setSectionLoading(false);
    }
  };

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchStats();
    ambulanceService.getStats().then((r) => setAmbulanceStats(r.data)).catch(() => {});
  }, [user]);

  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const onEscape = (e) => { if (e.key === 'Escape') { setModal(null); setConfirmDeleteMedicine(null); setAmbStatusModal(null); } };
    if (modal || confirmDeleteMedicine || ambStatusModal) {
      document.addEventListener('keydown', onEscape);
      return () => document.removeEventListener('keydown', onEscape);
    }
  }, [modal, confirmDeleteMedicine]);

  const loadSection = (s) => {
    if (s === 'overview') {
      adminService.getActivity().then((r) => setActivity(r.data)).catch(() => setActivity(null));
      adminService.listExtensionRequests().then((r) => setExtensionRequests(r.data || [])).catch(() => setExtensionRequests([]));
    }
    if (s === 'analytics') {
      adminService.getAnalytics().then((r) => setAnalytics(r.data)).catch(() => setAnalytics(null));
    }
    if (s === 'users') fetchUsers();
    if (s === 'doctors' || s === 'appointments') fetchDoctors();
    if (s === 'medicines') fetchMedicines();
    if (s === 'pending') {
      setSectionLoading(true);
      adminService.listPendingPhone()
        .then((r) => setPendingPhone(r.data || []))
        .catch(() => setPendingPhone([]))
        .finally(() => setSectionLoading(false));
    }
    if (s === 'extensions') {
      setSectionLoading(true);
      adminService.listExtensionRequests()
        .then((r) => setExtensionRequests(r.data || []))
        .catch(() => setExtensionRequests([]))
        .finally(() => setSectionLoading(false));
    }
    if (s === 'referrals') {
      setSectionLoading(true);
      adminService.listReferrals()
        .then((r) => setReferrals(r.data || []))
        .catch(() => setReferrals([]))
        .finally(() => setSectionLoading(false));
    }
    if (s === 'certificates') {
      setSectionLoading(true);
      certificateService.listForAdmin()
        .then((r) => setCertificates(Array.isArray(r.data) ? r.data : []))
        .catch(() => setCertificates([]))
        .finally(() => setSectionLoading(false));
    }
    if (s === 'appointments') fetchAppointments();
    if (s === 'prescriptions') fetchPrescriptions();
    if (s === 'ambulance') fetchAmbulanceRequests();
  };

  const fetchAmbulanceRequests = async () => {
    setSectionLoading(true);
    try {
      const params = { page: ambPage, limit: 15 };
      if (ambFilter) params.status = ambFilter;
      const [listRes, statsRes] = await Promise.all([
        ambulanceService.list(params),
        ambulanceService.getStats()
      ]);
      setAmbulanceRequests(listRes.data?.requests || []);
      setAmbulanceTotal(listRes.data?.total || 0);
      setAmbulanceStats(statsRes.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load ambulance requests', 'error');
    } finally {
      setSectionLoading(false);
    }
  };

  const handleAmbulanceStatusUpdate = async (id, status, notes) => {
    try {
      await ambulanceService.updateStatus(id, { status, notes });
      showToast(`Ambulance request ${status}`);
      setAmbStatusModal(null);
      fetchAmbulanceRequests();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  useEffect(() => {
    loadSection(section);
  }, [section, searchDebounced, roleFilter, page, apptPage, apptFilters, prescPage, ambPage, ambFilter]);

  const handleSync = async () => {
    if (syncing) return;
    setSyncing(true);
    setSyncDone(false);
    setStats(null);
    setActivity(null);
    setAnalytics(null);
    if (section === 'users') { setUsers([]); setUsersTotal(0); }
    if (section === 'doctors') setDoctors([]);
    if (section === 'medicines') setMedicines([]);
    if (section === 'appointments') { setAppointments([]); setAppointmentsTotal(0); }
    if (section === 'prescriptions') { setPrescriptions([]); setPrescTotal(0); }
    if (section === 'pending') setPendingPhone([]);
    if (section === 'extensions') setExtensionRequests([]);
    if (section === 'referrals') setReferrals([]);
    if (section === 'certificates') setCertificates([]);
    if (section === 'ambulance') { setAmbulanceRequests([]); setAmbulanceTotal(0); setAmbulanceStats(null); }
    try {
      await fetchStats();
      loadSection(section);
      setLastSynced(new Date());
      setSyncDone(true);
      setTimeout(() => setSyncDone(false), 1500);
      showToast('Data refreshed');
    } catch {
      showToast('Refresh failed', 'error');
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleSync();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [section, syncing]);

  const formatLastSynced = () => {
    if (!lastSynced) return null;
    const diff = Math.round((Date.now() - lastSynced.getTime()) / 1000);
    if (diff < 5) return 'Just now';
    if (diff < 60) return `${diff}s ago`;
    return `${Math.floor(diff / 60)}m ago`;
  };
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!lastSynced) return;
    const iv = setInterval(() => setTick((t) => t + 1), 10000);
    return () => clearInterval(iv);
  }, [lastSynced]);

  const fetchAppointments = async () => {
    setSectionLoading(true);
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
      setSectionLoading(false);
    }
  };

  const fetchPrescriptions = async () => {
    setSectionLoading(true);
    try {
      const res = await adminService.listPrescriptions({ page: prescPage, limit: 15 });
      setPrescriptions(res.data?.prescriptions || []);
      setPrescTotal(res.data?.total || 0);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load', 'error');
    } finally {
      setSectionLoading(false);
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
    setConfirmDeleteMedicine(null);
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

  const handleSendCertificateEmail = async (id) => {
    setCertSending(id);
    try {
      await certificateService.sendEmail(id);
      showToast('Certificate PDF sent to student email');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to send email', 'error');
    } finally {
      setCertSending(null);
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
          <div className="admin-nav-group">
            <span className="admin-nav-group-label">Dashboard</span>
            {SECTIONS.filter((s) => ['overview', 'analytics'].includes(s.id)).map((s) => (
              <button key={s.id} className={`admin-nav-item ${section === s.id ? 'active' : ''}`} onClick={() => { setSection(s.id); setSidebarOpen(false); }}>
                <span className="admin-nav-icon">{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
          <div className="admin-nav-group">
            <span className="admin-nav-group-label">Management</span>
            {SECTIONS.filter((s) => ['users', 'doctors', 'appointments', 'prescriptions', 'medicines'].includes(s.id)).map((s) => (
              <button key={s.id} className={`admin-nav-item ${section === s.id ? 'active' : ''}`} onClick={() => { setSection(s.id); setSidebarOpen(false); }}>
                <span className="admin-nav-icon">{s.icon}</span>
                <span>{s.label}</span>
                {s.id === 'medicines' && (stats?.lowStock || 0) > 0 && <span className="admin-nav-badge">{stats.lowStock}</span>}
              </button>
            ))}
          </div>
          <div className="admin-nav-group">
            <span className="admin-nav-group-label">Approvals</span>
            {SECTIONS.filter((s) => ['pending', 'extensions'].includes(s.id)).map((s) => (
              <button key={s.id} className={`admin-nav-item ${section === s.id ? 'active' : ''}`} onClick={() => { setSection(s.id); setSidebarOpen(false); }}>
                <span className="admin-nav-icon">{s.icon}</span>
                <span>{s.label}</span>
                {s.id === 'pending' && (stats?.pendingPhone || 0) > 0 && <span className="admin-nav-badge">{stats.pendingPhone}</span>}
                {s.id === 'extensions' && (extensionRequests?.length || 0) > 0 && <span className="admin-nav-badge">{extensionRequests.length}</span>}
              </button>
            ))}
          </div>
          <div className="admin-nav-group">
            <span className="admin-nav-group-label">Records</span>
            {SECTIONS.filter((s) => ['referrals', 'certificates'].includes(s.id)).map((s) => (
              <button key={s.id} className={`admin-nav-item ${section === s.id ? 'active' : ''}`} onClick={() => { setSection(s.id); setSidebarOpen(false); }}>
                <span className="admin-nav-icon">{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
          <div className="admin-nav-group">
            <span className="admin-nav-group-label">Emergency</span>
            {SECTIONS.filter((s) => ['ambulance'].includes(s.id)).map((s) => (
              <button key={s.id} className={`admin-nav-item ${section === s.id ? 'active' : ''}`} onClick={() => { setSection(s.id); setSidebarOpen(false); }}>
                <span className="admin-nav-icon">{s.icon}</span>
                <span>{s.label}</span>
                {ambulanceStats?.pending > 0 && (
                  <span className="admin-nav-badge">{ambulanceStats.pending}</span>
                )}
              </button>
            ))}
          </div>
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
            <div className="admin-sync-wrapper">
              <button
                type="button"
                className={`admin-sync-btn${syncing ? ' spinning' : ''}${syncDone ? ' done' : ''}`}
                onClick={handleSync}
                disabled={syncing}
                title="Refresh data (Ctrl+Shift+R)"
                aria-label="Sync and refresh data"
              >
                <span className="admin-sync-icon">
                  {syncDone ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 2v6h-6" />
                      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
                      <path d="M3 22v-6h6" />
                      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
                    </svg>
                  )}
                </span>
                <span className="admin-sync-label">
                  {syncing ? 'Syncing' : syncDone ? 'Done' : 'Sync'}
                </span>
                {syncing && <span className="admin-sync-dots"><span>.</span><span>.</span><span>.</span></span>}
                <kbd className="admin-sync-kbd">⌘⇧R</kbd>
              </button>
              {lastSynced && !syncing && (
                <span className="admin-sync-timestamp">{formatLastSynced()}</span>
              )}
            </div>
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
                <h2 className="admin-welcome-title">Welcome back, {user?.name}</h2>
                <p>Here&apos;s a quick overview of your platform. Use the sidebar to manage users, appointments, and more.</p>
                <div className="admin-quick-actions">
                  {(stats?.pendingPhone || 0) > 0 && (
                    <button type="button" className="admin-quick-btn admin-quick-pending" onClick={() => setSection('pending')}>
                      ⏳ {stats.pendingPhone} phone approval{stats.pendingPhone > 1 ? 's' : ''} pending
                    </button>
                  )}
                  {(extensionRequests?.length || 0) > 0 && (
                    <button type="button" className="admin-quick-btn admin-quick-pending" onClick={() => setSection('extensions')}>
                      🔄 {extensionRequests.length} extension request{extensionRequests.length > 1 ? 's' : ''}
                    </button>
                  )}
                  {(stats?.lowStock || 0) > 0 && (
                    <button type="button" className="admin-quick-btn admin-quick-warning" onClick={() => setSection('medicines')}>
                      ⚠️ {stats.lowStock} medicine{stats.lowStock > 1 ? 's' : ''} low stock
                    </button>
                  )}
                </div>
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
                  <label htmlFor="admin-users-search" className="sr-only">Search users</label>
                  <input
                    id="admin-users-search"
                    type="text"
                    className="admin-input"
                    placeholder="Search name, email, roll..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                    style={{ maxWidth: 240 }}
                  />
                  <label htmlFor="admin-users-role" className="sr-only">Filter by role</label>
                  <select
                    id="admin-users-role"
                    className="admin-select"
                    value={roleFilter}
                    onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
                  >
                    <option value="">All roles</option>
                    <option value="student">Student</option>
                    <option value="doctor">Doctor</option>
                    <option value="faculty">Faculty</option>
                    <option value="pharmacy">Pharmacy</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="admin-table-wrap">
                {sectionLoading ? (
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
                {sectionLoading ? (
                  <div className="admin-loading">
                    <div className="admin-spinner" />
                    <span>Loading doctors...</span>
                  </div>
                ) : doctors.length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="admin-empty-icon">🩺</span>
                    <p>No doctors yet</p>
                    <span className="admin-empty-hint">Sync registered users or add manually</span>
                  </div>
                ) : (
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
                )}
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
                {sectionLoading ? (
                  <div className="admin-loading"><div className="admin-spinner" /><span>Loading...</span></div>
                ) : appointments.length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="admin-empty-icon">📅</span>
                    <p>No appointments found</p>
                    <span className="admin-empty-hint">Adjust filters or check back later</span>
                  </div>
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
                {sectionLoading ? (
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
                {sectionLoading ? (
                  <div className="admin-loading">
                    <div className="admin-spinner" />
                    <span>Loading medicines...</span>
                  </div>
                ) : medicines.length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="admin-empty-icon">💊</span>
                    <p>No medicines in inventory</p>
                    <span className="admin-empty-hint">Add medicines to get started</span>
                  </div>
                ) : (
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
                          <button className="admin-btn admin-btn-sm admin-btn-danger" onClick={() => setConfirmDeleteMedicine(m)} aria-label={`Delete ${m.name}`}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                )}
              </div>
            </div>
          )}

          {section === 'extensions' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">Account Extension Requests</h2>
              </div>
              <div className="admin-table-wrap">
                {sectionLoading ? (
                  <div className="admin-loading">
                    <div className="admin-spinner" />
                    <span>Loading...</span>
                  </div>
                ) : extensionRequests.length === 0 ? (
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

          {section === 'referrals' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">External Hospital Referrals</h2>
              </div>
              <div className="admin-table-wrap">
                {sectionLoading ? (
                  <div className="admin-loading">
                    <div className="admin-spinner" />
                    <span>Loading referrals...</span>
                  </div>
                ) : referrals.length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="admin-empty-icon">🏥</span>
                    <p>No referrals yet</p>
                  </div>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Doctor</th>
                        <th>Hospital</th>
                        <th>Urgency</th>
                        <th>Reason</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {referrals.map((r) => (
                        <tr key={r.id}>
                          <td>{r.student?.name || '—'}<br /><span className="admin-muted-text">{r.student?.rollNumber || r.student?.email}</span></td>
                          <td>Dr. {r.Doctor?.User?.name || '—'}</td>
                          <td>{r.hospitalName}<br /><span className="admin-muted-text">{r.hospitalAddress || '—'}</span></td>
                          <td><span className={`admin-role-badge ${r.urgency === 'critical' ? 'danger' : r.urgency === 'urgent' ? 'warning' : ''}`}>{r.urgency}</span></td>
                          <td style={{ maxWidth: 200 }}>{r.reason}</td>
                          <td>{r.createdAt ? new Date(r.createdAt).toLocaleString() : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {section === 'certificates' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">Approved Certificates</h2>
              </div>
              <p className="admin-muted-text" style={{ padding: '0 1.5rem 1rem', margin: 0 }}>Send certificate PDF to the student&apos;s email.</p>
              <div className="admin-table-wrap">
                {sectionLoading ? (
                  <div className="admin-loading">
                    <div className="admin-spinner" />
                    <span>Loading certificates...</span>
                  </div>
                ) : certificates.length === 0 ? (
                  <div className="admin-empty-state">
                    <span className="admin-empty-icon">📜</span>
                    <p>No approved certificates yet</p>
                  </div>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Doctor</th>
                        <th>Type</th>
                        <th>Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {certificates.map((c) => (
                        <tr key={c.id}>
                          <td>{c.student?.name || '—'}<br /><span className="admin-muted-text">{c.student?.email}</span></td>
                          <td>Dr. {c.doctor?.name || '—'}</td>
                          <td>{c.template || 'default'}</td>
                          <td>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}</td>
                          <td>
                            <button
                              className="admin-btn admin-btn-sm admin-btn-primary"
                              onClick={() => handleSendCertificateEmail(c.id)}
                              disabled={certSending === c.id}
                            >
                              {certSending === c.id ? 'Sending...' : 'Send PDF to Email'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {section === 'ambulance' && (
            <>
              {ambulanceStats && (
                <div className="admin-stats" style={{ marginBottom: '1.5rem' }}>
                  <div className="admin-stat-card">
                    <div className="admin-stat-icon" style={{ background: 'linear-gradient(135deg, #fef3c7, #fde68a)' }}>🚨</div>
                    <div className="admin-stat-info">
                      <span className="admin-stat-value">{ambulanceStats.pending}</span>
                      <span className="admin-stat-label">Pending</span>
                    </div>
                  </div>
                  <div className="admin-stat-card">
                    <div className="admin-stat-icon" style={{ background: 'linear-gradient(135deg, #dbeafe, #93c5fd)' }}>🚑</div>
                    <div className="admin-stat-info">
                      <span className="admin-stat-value">{ambulanceStats.dispatched + ambulanceStats.enRoute}</span>
                      <span className="admin-stat-label">Active</span>
                    </div>
                  </div>
                  <div className="admin-stat-card">
                    <div className="admin-stat-icon" style={{ background: 'linear-gradient(135deg, #dcfce7, #86efac)' }}>📊</div>
                    <div className="admin-stat-info">
                      <span className="admin-stat-value">{ambulanceStats.todayTotal}</span>
                      <span className="admin-stat-label">Today</span>
                    </div>
                  </div>
                </div>
              )}
              <div className="admin-card">
                <div className="admin-card-header">
                  <h2 className="admin-card-title">Ambulance Requests</h2>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <label htmlFor="amb-status-filter" className="sr-only">Filter by status</label>
                    <select
                      id="amb-status-filter"
                      className="admin-select"
                      value={ambFilter}
                      onChange={(e) => { setAmbFilter(e.target.value); setAmbPage(1); }}
                    >
                      <option value="">All statuses</option>
                      <option value="pending">Pending</option>
                      <option value="dispatched">Dispatched</option>
                      <option value="en_route">En Route</option>
                      <option value="arrived">Arrived</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
                <div className="admin-table-wrap">
                  {sectionLoading ? (
                    <div className="admin-loading">
                      <div className="admin-spinner" />
                      <span>Loading ambulance requests...</span>
                    </div>
                  ) : ambulanceRequests.length === 0 ? (
                    <div className="admin-empty-state">
                      <span className="admin-empty-icon">🚑</span>
                      <p>No ambulance requests{ambFilter ? ` with status "${ambFilter}"` : ''}</p>
                    </div>
                  ) : (
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Requester</th>
                          <th>Phone</th>
                          <th>Location</th>
                          <th>Severity</th>
                          <th>Status</th>
                          <th>Time</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ambulanceRequests.map((r) => (
                          <tr key={r.id}>
                            <td>
                              {r.name}
                              {r.requester && <><br /><span className="admin-muted-text">{r.requester.rollNumber || r.requester.email}</span></>}
                            </td>
                            <td>{r.phone}</td>
                            <td>{r.location}</td>
                            <td>
                              <span className={`amb-badge amb-badge-${r.emergencyLevel}`}>
                                {r.emergencyLevel === 'critical' ? '🔴 Critical' : r.emergencyLevel === 'moderate' ? '🟡 Moderate' : '🟢 Non-urgent'}
                              </span>
                            </td>
                            <td>
                              <span className={`amb-status amb-status-${r.status}`}>
                                {r.status.replace('_', ' ')}
                              </span>
                            </td>
                            <td>
                              <span title={new Date(r.createdAt).toLocaleString()}>
                                {new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              <br />
                              <span className="admin-muted-text">{new Date(r.createdAt).toLocaleDateString()}</span>
                            </td>
                            <td>
                              {['pending', 'dispatched', 'en_route', 'arrived'].includes(r.status) ? (
                                <button
                                  className="admin-btn admin-btn-sm admin-btn-primary"
                                  onClick={() => setAmbStatusModal(r)}
                                >
                                  Update
                                </button>
                              ) : (
                                <span className="admin-muted-text">{r.status === 'completed' ? '✓ Done' : '✕ Cancelled'}</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
                {ambulanceTotal > 15 && (
                  <div className="admin-pagination">
                    <button className="admin-btn admin-btn-sm" disabled={ambPage <= 1} onClick={() => setAmbPage(ambPage - 1)}>Previous</button>
                    <span className="admin-page-info">Page {ambPage} of {Math.ceil(ambulanceTotal / 15)}</span>
                    <button className="admin-btn admin-btn-sm" disabled={ambPage >= Math.ceil(ambulanceTotal / 15)} onClick={() => setAmbPage(ambPage + 1)}>Next</button>
                  </div>
                )}
              </div>
            </>
          )}

          {section === 'pending' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">Phone Change Requests</h2>
              </div>
              <div className="admin-table-wrap">
                {sectionLoading ? (
                  <div className="admin-loading">
                    <div className="admin-spinner" />
                    <span>Loading...</span>
                  </div>
                ) : usersNeedingApproval.length === 0 ? (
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
              <button type="button" className="admin-modal-close" onClick={() => setModal(null)} aria-label="Close">×</button>
            </div>
            <form onSubmit={handleImportCSV}>
              <div className="admin-modal-body">
                <p style={{ fontSize: '0.9rem', color: 'var(--admin-muted)', marginBottom: '1rem' }}>
                  Upload a CSV with existing university users. Required columns: <strong>Name</strong>, <strong>Email</strong> (@nitw.ac.in, @student.nitw.ac.in or @gmail.com for testing), <strong>Role</strong> (student/doctor/faculty/other). Optional: Roll Number, Phone, Year, Branch, Gender, Age, Blood Group, Hostel Name, Hostel Room, Address.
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
                  <label htmlFor="admin-import-csv">Select CSV file</label>
                  <input
                    id="admin-import-csv"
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
              <button type="button" className="admin-modal-close" onClick={() => setModal(null)} aria-label="Close">×</button>
            </div>
            <form onSubmit={handleAddDoctor}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label htmlFor="admin-add-doctor-user">Select User (doctor role)</label>
                  <select
                    id="admin-add-doctor-user"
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
                  <label htmlFor="admin-add-doctor-spec">Specialization</label>
                  <select
                    id="admin-add-doctor-spec"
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
              <button type="button" className="admin-modal-close" onClick={() => { setModal(null); setEditMedicineForm(null); }} aria-label="Close">×</button>
            </div>
            <form onSubmit={handleEditMedicine}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label htmlFor="admin-edit-med-name">Name</label>
                  <input id="admin-edit-med-name" className="admin-input" value={editMedicineForm.name} onChange={(e) => setEditMedicineForm((f) => ({ ...f, name: e.target.value }))} required />
                </div>
                <div className="admin-form-group">
                  <label htmlFor="admin-edit-med-brand">Brand</label>
                  <input id="admin-edit-med-brand" className="admin-input" value={editMedicineForm.brand || ''} onChange={(e) => setEditMedicineForm((f) => ({ ...f, brand: e.target.value }))} />
                </div>
                <div className="admin-form-group">
                  <label htmlFor="admin-edit-med-qty">Quantity</label>
                  <input id="admin-edit-med-qty" type="number" min="0" className="admin-input" value={editMedicineForm.quantity} onChange={(e) => setEditMedicineForm((f) => ({ ...f, quantity: e.target.value }))} />
                </div>
                <div className="admin-form-group">
                  <label htmlFor="admin-edit-med-unit">Unit</label>
                  <select id="admin-edit-med-unit" className="admin-input" value={editMedicineForm.unit || 'tablet'} onChange={(e) => setEditMedicineForm((f) => ({ ...f, unit: e.target.value }))}>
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
              <button type="button" className="admin-modal-close" onClick={() => setModal(null)} aria-label="Close">×</button>
            </div>
            <form onSubmit={handleAddMedicine}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label htmlFor="admin-add-med-name">Name</label>
                  <input id="admin-add-med-name" className="admin-input" value={addMedicineForm.name} onChange={(e) => setAddMedicineForm((f) => ({ ...f, name: e.target.value }))} required />
                </div>
                <div className="admin-form-group">
                  <label htmlFor="admin-add-med-brand">Brand</label>
                  <input id="admin-add-med-brand" className="admin-input" value={addMedicineForm.brand} onChange={(e) => setAddMedicineForm((f) => ({ ...f, brand: e.target.value }))} />
                </div>
                <div className="admin-form-group">
                  <label htmlFor="admin-add-med-qty">Quantity</label>
                  <input id="admin-add-med-qty" type="number" min="0" className="admin-input" value={addMedicineForm.quantity} onChange={(e) => setAddMedicineForm((f) => ({ ...f, quantity: parseInt(e.target.value) || 0 }))} />
                </div>
                <div className="admin-form-group">
                  <label htmlFor="admin-add-med-unit">Unit</label>
                  <select id="admin-add-med-unit" className="admin-input" value={addMedicineForm.unit} onChange={(e) => setAddMedicineForm((f) => ({ ...f, unit: e.target.value }))}>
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

      {/* Ambulance status update modal */}
      {ambStatusModal && (
        <div className="admin-modal-overlay" onClick={() => setAmbStatusModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">Update Ambulance Request</h3>
              <button type="button" className="admin-modal-close" onClick={() => setAmbStatusModal(null)} aria-label="Close">×</button>
            </div>
            <div className="admin-modal-body">
              <div style={{ marginBottom: '1rem', padding: '0.75rem', background: '#f8fafc', borderRadius: 8, fontSize: '0.88rem' }}>
                <p style={{ margin: 0 }}><strong>{ambStatusModal.name}</strong> — {ambStatusModal.phone}</p>
                <p style={{ margin: '0.25rem 0 0' }}>📍 {ambStatusModal.location}</p>
                <p style={{ margin: '0.25rem 0 0' }}>
                  Severity: <span className={`amb-badge amb-badge-${ambStatusModal.emergencyLevel}`}>
                    {ambStatusModal.emergencyLevel}
                  </span>
                </p>
              </div>
              <div className="admin-form-group">
                <label htmlFor="amb-new-status">Status</label>
                <select
                  id="amb-new-status"
                  className="admin-input"
                  defaultValue={ambStatusModal.status}
                  onChange={(e) => setAmbStatusModal({ ...ambStatusModal, _newStatus: e.target.value })}
                >
                  <option value="pending">Pending</option>
                  <option value="dispatched">Dispatched</option>
                  <option value="en_route">En Route</option>
                  <option value="arrived">Arrived</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="admin-form-group">
                <label htmlFor="amb-notes">Notes (optional)</label>
                <textarea
                  id="amb-notes"
                  className="admin-input"
                  rows={2}
                  placeholder="Driver name, ETA, etc."
                  defaultValue={ambStatusModal.notes || ''}
                  onChange={(e) => setAmbStatusModal({ ...ambStatusModal, _notes: e.target.value })}
                />
              </div>
              <div className="admin-form-group">
                <label htmlFor="amb-assigned">Assigned To (optional)</label>
                <input
                  id="amb-assigned"
                  type="text"
                  className="admin-input"
                  placeholder="Driver or responder name"
                  defaultValue={ambStatusModal.assignedTo || ''}
                  onChange={(e) => setAmbStatusModal({ ...ambStatusModal, _assignedTo: e.target.value })}
                />
              </div>
            </div>
            <div className="admin-modal-footer">
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setAmbStatusModal(null)}>Cancel</button>
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                onClick={() => handleAmbulanceStatusUpdate(
                  ambStatusModal.id,
                  ambStatusModal._newStatus || ambStatusModal.status,
                  ambStatusModal._notes ?? ambStatusModal.notes
                )}
              >
                Update Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm delete medicine modal */}
      {confirmDeleteMedicine && (
        <div className="admin-modal-overlay" onClick={() => setConfirmDeleteMedicine(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">Delete Medicine</h3>
              <button className="admin-modal-close" onClick={() => setConfirmDeleteMedicine(null)} aria-label="Close">×</button>
            </div>
            <div className="admin-modal-body">
              <p>Delete <strong>{confirmDeleteMedicine.name}</strong>? This cannot be undone.</p>
            </div>
            <div className="admin-modal-footer">
              <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setConfirmDeleteMedicine(null)}>Cancel</button>
              <button type="button" className="admin-btn admin-btn-danger" onClick={() => handleDeleteMedicine(confirmDeleteMedicine.id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className={`admin-toast ${toast.type}`} role="alert">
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
