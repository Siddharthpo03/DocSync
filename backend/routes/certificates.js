const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const { listForUser, listForDoctor, request, approve, listForAdmin, sendEmail } = require('../controllers/certificateController');

router.get('/my', auth, listForUser);
router.get('/doctor', auth, permit('doctor'), listForDoctor);
router.get('/admin', auth, permit('admin'), listForAdmin);
router.post('/request', auth, permit('student', 'faculty', 'other'), request);
router.put('/:id/approve', auth, permit('doctor'), approve);
router.post('/:id/send-email', auth, permit('admin'), sendEmail);

module.exports = router;
