const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { book, listForUser, listForDoctor, requestAfterHours } = require('../controllers/appointmentController');
const { permit } = require('../middleware/auth');

router.post('/book', auth, book);
router.post('/request-after-hours', auth, requestAfterHours);
router.get('/my', auth, listForUser);
router.get('/doctor', auth, permit('doctor'), listForDoctor);

module.exports = router;
