import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { ambulanceService } from '../services/api';
import Header from '../components/Header.jsx';
import AmbulanceButton from '../components/AmbulanceButton.jsx';
import '../styles/Dashboard.css';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', color: '#92400e', bg: '#fef3c7' },
  { value: 'dispatched', label: 'Dispatched', color: '#1e40af', bg: '#dbeafe' },
  { value: 'en_route', label: 'En Route', color: '#3730a3', bg: '#e0e7ff' },
  { value: 'arrived', label: 'Arrived', color: '#166534', bg: '#dcfce7' },
  { value: 'completed', label: 'Completed', color: '#15803d', bg: '#f0fdf4' },
  { value: 'cancelled', label: 'Cancelled', color: '#64748b', bg: '#f1f5f9' }
];

function DoctorAmbulance() {
  const { user } = useContext(AuthContext);
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [toast, setToast] = useState(null);
  const [updateModal, setUpdateModal] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter) params.status = filter;
      const [listRes, statsRes] = await Promise.all([
        ambulanceService.list(params),
        ambulanceService.getStats()
      ]);
      setRequests(listRes.data?.requests || []);
      setStats(statsRes.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
  }, [user, filter]);

  const handleStatusUpdate = async () => {
    if (!updateModal) return;
    try {
      await ambulanceService.updateStatus(updateModal.id, {
        status: updateModal._newStatus || updateModal.status,
        notes: updateModal._notes ?? updateModal.notes
      });
      showToast('Status updated');
      setUpdateModal(null);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update', 'error');
    }
  };

  if (!user) return null;

  return (
    <div className="dashboard-wrapper">
      <Header />
      <div className="dashboard-container" style={{ maxWidth: 1000 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <Link to="/dashboard/doctor" style={{ color: '#6366f1', textDecoration: 'none', fontSize: '0.85rem' }}>← Back to Dashboard</Link>
            <h1 style={{ margin: '0.5rem 0 0', fontSize: '1.6rem' }}>🚑 Ambulance Requests</h1>
            <p style={{ color: '#64748b', margin: '0.25rem 0 0' }}>View and manage emergency ambulance requests</p>
          </div>
          <button
            type="button"
            onClick={fetchData}
            style={{ padding: '0.5rem 1rem', borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}
          >
            ↻ Refresh
          </button>
        </div>

        {stats && (
          <div className="dashboard-stats" style={{ marginBottom: '1.5rem' }}>
            <div className="stat-card">
              <div className="stat-icon">🚨</div>
              <div className="stat-value">{stats.pending}</div>
              <div className="stat-label">Pending</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🚑</div>
              <div className="stat-value">{stats.activeTotal}</div>
              <div className="stat-label">Active</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-value">{stats.todayTotal}</div>
              <div className="stat-label">Today</div>
            </div>
          </div>
        )}

        <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <label htmlFor="doc-amb-filter" style={{ fontWeight: 600, fontSize: '0.88rem', color: '#475569' }}>Filter:</label>
          <select
            id="doc-amb-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ padding: '0.4rem 0.75rem', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '0.88rem' }}
          >
            <option value="">All</option>
            {STATUS_OPTIONS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="dashboard-loading" style={{ minHeight: 200 }}>
            <div className="loading-spinner" />
            <span className="loading-text">Loading requests...</span>
          </div>
        ) : requests.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#94a3b8' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🚑</div>
            <p style={{ fontWeight: 600 }}>No ambulance requests{filter ? ` with status "${filter}"` : ''}</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {requests.map((r) => {
              const severity = STATUS_OPTIONS.find(s => s.value === r.status) || STATUS_OPTIONS[0];
              return (
                <div
                  key={r.id}
                  style={{
                    background: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    padding: '1rem 1.25rem',
                    borderLeft: `4px solid ${r.emergencyLevel === 'critical' ? '#ef4444' : r.emergencyLevel === 'moderate' ? '#f59e0b' : '#22c55e'}`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem' }}>
                        {r.name}
                        <span style={{
                          marginLeft: '0.5rem',
                          padding: '0.15rem 0.5rem',
                          borderRadius: 12,
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          background: r.emergencyLevel === 'critical' ? '#fef2f2' : r.emergencyLevel === 'moderate' ? '#fffbeb' : '#f0fdf4',
                          color: r.emergencyLevel === 'critical' ? '#dc2626' : r.emergencyLevel === 'moderate' ? '#d97706' : '#16a34a',
                          border: `1px solid ${r.emergencyLevel === 'critical' ? '#fecaca' : r.emergencyLevel === 'moderate' ? '#fde68a' : '#bbf7d0'}`
                        }}>
                          {r.emergencyLevel === 'critical' ? '🔴 Critical' : r.emergencyLevel === 'moderate' ? '🟡 Moderate' : '🟢 Non-urgent'}
                        </span>
                      </div>
                      <div style={{ color: '#64748b', fontSize: '0.88rem' }}>📞 {r.phone} &nbsp;·&nbsp; 📍 {r.location}</div>
                      {r.requester && <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '0.2rem' }}>{r.requester.email} {r.requester.rollNumber ? `(${r.requester.rollNumber})` : ''}</div>}
                      {r.notes && <div style={{ color: '#475569', fontSize: '0.85rem', marginTop: '0.3rem', fontStyle: 'italic' }}>Note: {r.notes}</div>}
                      {r.assignedTo && <div style={{ color: '#475569', fontSize: '0.85rem', marginTop: '0.15rem' }}>Assigned: {r.assignedTo}</div>}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem' }}>
                      <span style={{
                        padding: '0.2rem 0.6rem',
                        borderRadius: 20,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        background: severity.bg,
                        color: severity.color,
                        textTransform: 'capitalize'
                      }}>
                        {r.status.replace('_', ' ')}
                      </span>
                      <span style={{ color: '#94a3b8', fontSize: '0.75rem' }} title={new Date(r.createdAt).toLocaleString()}>
                        {new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                      {['pending', 'dispatched', 'en_route', 'arrived'].includes(r.status) && (
                        <button
                          type="button"
                          onClick={() => setUpdateModal({ ...r, _newStatus: r.status, _notes: r.notes || '' })}
                          style={{
                            padding: '0.35rem 0.75rem',
                            borderRadius: 8,
                            border: '1px solid #6366f1',
                            background: '#eef2ff',
                            color: '#4f46e5',
                            fontWeight: 600,
                            fontSize: '0.8rem',
                            cursor: 'pointer'
                          }}
                        >
                          Update Status
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {updateModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }} onClick={() => setUpdateModal(null)}>
          <div style={{ background: '#fff', borderRadius: 16, padding: '1.5rem', maxWidth: 440, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Update Request</h3>
              <button type="button" onClick={() => setUpdateModal(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8' }} aria-label="Close">×</button>
            </div>
            <div style={{ background: '#f8fafc', borderRadius: 8, padding: '0.75rem', marginBottom: '1rem', fontSize: '0.88rem' }}>
              <strong>{updateModal.name}</strong> — {updateModal.phone}<br />
              📍 {updateModal.location}
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="doc-amb-status" style={{ fontWeight: 600, fontSize: '0.88rem', display: 'block', marginBottom: '0.35rem' }}>Status</label>
              <select
                id="doc-amb-status"
                value={updateModal._newStatus}
                onChange={(e) => setUpdateModal({ ...updateModal, _newStatus: e.target.value })}
                style={{ width: '100%', padding: '0.5rem', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '0.9rem' }}
              >
                {STATUS_OPTIONS.map(s => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div style={{ marginBottom: '1.25rem' }}>
              <label htmlFor="doc-amb-notes" style={{ fontWeight: 600, fontSize: '0.88rem', display: 'block', marginBottom: '0.35rem' }}>Notes</label>
              <textarea
                id="doc-amb-notes"
                value={updateModal._notes}
                onChange={(e) => setUpdateModal({ ...updateModal, _notes: e.target.value })}
                rows={2}
                placeholder="ETA, driver info, etc."
                style={{ width: '100%', padding: '0.5rem', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '0.9rem', resize: 'vertical', fontFamily: 'inherit' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setUpdateModal(null)} style={{ padding: '0.5rem 1rem', borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}>Cancel</button>
              <button type="button" onClick={handleStatusUpdate} style={{ padding: '0.5rem 1rem', borderRadius: 8, border: 'none', background: '#6366f1', color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem' }}>Update</button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`dashboard-toast ${toast.type}`} role="alert">
          {toast.type === 'error' && '✕ '}{toast.message}
        </div>
      )}
      <AmbulanceButton />
    </div>
  );
}

export default DoctorAmbulance;
