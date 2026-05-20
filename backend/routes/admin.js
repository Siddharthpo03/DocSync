const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const uploadCsv = require('../middleware/uploadCsv');
const {
  getStats,
  listUsers,
  importUsersCSV,
  toggleUserActive,
  listAllDoctors,
  syncDoctorProfiles,
  approvePhoneChange,
  rejectPhoneChange,
  listPendingPhoneChanges,
  listAllAppointments,
  getAnalytics,
  getRecentActivity,
  listAllPrescriptions,
  updateAppointmentStatus,
  listExtensionRequests,
  approveExtension,
  rejectExtension,
  setDoctorAvailability,
  listReferrals
} = require('../controllers/adminController');

router.use(auth, permit('admin'));

router.get('/stats', getStats);
router.get('/analytics', getAnalytics);
router.get('/activity', getRecentActivity);
router.get('/pending-phone', listPendingPhoneChanges);
router.get('/users', listUsers);
router.post('/users/import-csv', (req, res, next) => {
  uploadCsv.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message || 'File upload failed' });
    next();
  });
}, importUsersCSV);
router.put('/users/:id/toggle-active', toggleUserActive);
router.get('/doctors', listAllDoctors);
router.post('/doctors/sync', syncDoctorProfiles);
router.put('/users/:id/approve-phone', approvePhoneChange);
router.put('/users/:id/reject-phone', rejectPhoneChange);
router.get('/appointments', listAllAppointments);
router.put('/appointments/:id/status', updateAppointmentStatus);
router.get('/prescriptions', listAllPrescriptions);
router.get('/extension-requests', listExtensionRequests);
router.put('/extension-requests/:id/approve', approveExtension);
router.put('/extension-requests/:id/reject', rejectExtension);
router.put('/doctors/:id/availability', setDoctorAvailability);
router.get('/referrals', listReferrals);

module.exports = router;
