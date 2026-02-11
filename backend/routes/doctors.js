const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const { createDoctor, setOnline, setAvailability, getDoctorsBySpecialty, getMyProfile } = require('../controllers/doctorController');

router.post('/', auth, permit('admin'), createDoctor);
router.get('/me', auth, permit('doctor'), getMyProfile);
router.put('/status', auth, permit('doctor'), setOnline);
router.put('/availability', auth, permit('doctor'), setAvailability);
router.get('/', auth, getDoctorsBySpecialty);

module.exports = router;
