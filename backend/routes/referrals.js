const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const { create, listForPatient, listForDoctor } = require('../controllers/referralController');

router.post('/', auth, permit('doctor'), create);
router.get('/my', auth, listForPatient);
router.get('/doctor', auth, permit('doctor'), listForDoctor);

module.exports = router;
