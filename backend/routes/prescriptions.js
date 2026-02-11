const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const { create, sendToPharmacy, listForUser } = require('../controllers/prescriptionController');

router.get('/my', auth, listForUser);
router.post('/', auth, permit('doctor'), create);
router.post('/:id/send', auth, permit('doctor','admin'), sendToPharmacy);

module.exports = router;
