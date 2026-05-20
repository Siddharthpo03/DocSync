import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api'
});

// Add token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Clear auth on 401 (expired/invalid token) - syncs across the app
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth-logout'));
    }
    return Promise.reject(err);
  }
);

export const authService = {
  register: (data) => API.post('/auth/register', data),
  verifyOTP: (email, otp, securityData) => API.post('/auth/verify-otp', { email, otp, ...securityData }),
  login: (email, password) => API.post('/auth/login', { email, password }),
  getSecurityQuestions: () => API.get('/auth/security-questions'),
  requestPasswordReset: (email) => API.post('/auth/request-password-reset', { email }),
  verifySecurityAnswers: (email, answer1, answer2) => API.post('/auth/verify-security-answers', { email, answer1, answer2 }),
  resetPassword: (email, otp, newPassword) => API.post('/auth/reset-password', { email, otp, newPassword })
};

export const userService = {
  getProfile: () => API.get('/users/me'),
  updateProfile: (data) => API.put('/users/me', data),
  requestPhoneChange: (newPhone) => API.post('/users/me/request-phone-change', { newPhone }),
  getExtensionStatus: () => API.get('/users/extension-status'),
  requestExtension: () => API.post('/users/request-extension')
};

export const doctorService = {
  list: (specialty, availableOnly = false) =>
    API.get('/doctors', { params: { ...(specialty ? { specialty } : {}), ...(availableOnly ? { available: 'true' } : {}) } }),
  setOnline: (online) => API.put('/doctors/status', { online }),
  getMyProfile: () => API.get('/doctors/me'),
  setAvailability: (online, slots) => API.put('/doctors/availability', { online, slots }),
  create: (userId, specialization, slots) => API.post('/doctors', { userId, specialization, slots })
};

export const appointmentService = {
  book: (doctorId, datetime, mode) => API.post('/appointments/book', { doctorId, datetime, mode }),
  requestAfterHours: (doctorId) => API.post('/appointments/request-after-hours', { doctorId }),
  listMy: () => API.get('/appointments/my'),
  listForDoctor: () => API.get('/appointments/doctor')
};

export const prescriptionService = {
  listMy: () => API.get('/prescriptions/my'),
  listForPharmacy: () => API.get('/prescriptions/pharmacy'),
  create: (appointmentId, medicines, notes, studentId) =>
    API.post('/prescriptions', { appointmentId, medicines, notes, studentId }),
  sendToPharmacy: (prescriptionId) => API.post(`/prescriptions/${prescriptionId}/send`)
};

export const certificateService = {
  listMy: () => API.get('/certificates/my'),
  listForDoctor: () => API.get('/certificates/doctor'),
  listForAdmin: () => API.get('/certificates/admin'),
  request: (doctorId, template, data) => API.post('/certificates/request', { doctorId, template, data }),
  approve: (id) => API.put(`/certificates/${id}/approve`),
  sendEmail: (id) => API.post(`/certificates/${id}/send-email`)
};

export const referralService = {
  create: (data) => API.post('/referrals', data),
  listMy: () => API.get('/referrals/my'),
  listForDoctor: () => API.get('/referrals/doctor')
};

export const medicineService = {
  list: () => API.get('/medicines'),
  create: (data) => API.post('/medicines', data),
  update: (id, data) => API.put(`/medicines/${id}`, data),
  delete: (id) => API.delete(`/medicines/${id}`)
};

export const adminService = {
  getStats: () => API.get('/admin/stats'),
  getAnalytics: () => API.get('/admin/analytics'),
  getActivity: () => API.get('/admin/activity'),
  listUsers: (params) => API.get('/admin/users', { params }),
  importUsersCSV: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return API.post('/admin/users/import-csv', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  listPendingPhone: () => API.get('/admin/pending-phone'),
  toggleUserActive: (id) => API.put(`/admin/users/${id}/toggle-active`),
  listDoctors: () => API.get('/admin/doctors'),
  syncDoctors: () => API.post('/admin/doctors/sync'),
  approvePhoneChange: (id) => API.put(`/admin/users/${id}/approve-phone`),
  rejectPhoneChange: (id) => API.put(`/admin/users/${id}/reject-phone`),
  listAppointments: (params) => API.get('/admin/appointments', { params }),
  updateAppointmentStatus: (id, status) => API.put(`/admin/appointments/${id}/status`, { status }),
  listPrescriptions: (params) => API.get('/admin/prescriptions', { params }),
  listExtensionRequests: () => API.get('/admin/extension-requests'),
  approveExtension: (id) => API.put(`/admin/extension-requests/${id}/approve`),
  rejectExtension: (id) => API.put(`/admin/extension-requests/${id}/reject`),
  setDoctorAvailability: (id, online, slots) => API.put(`/admin/doctors/${id}/availability`, { online, slots }),
  listReferrals: () => API.get('/admin/referrals')
};

export const ambulanceService = {
  create: (data) => API.post('/ambulance', data),
  listMy: () => API.get('/ambulance/my'),
  list: (params) => API.get('/ambulance', { params }),
  getStats: () => API.get('/ambulance/stats'),
  updateStatus: (id, data) => API.put(`/ambulance/${id}/status`, data)
};

export default API;
