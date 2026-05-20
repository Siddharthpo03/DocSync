const express = require('express');
const router = express.Router();
const { auth, permit } = require('../middleware/auth');
const { create, list, listMy, updateStatus, getStats } = require('../controllers/ambulanceController');

router.post('/', auth, create);
router.get('/my', auth, listMy);
router.get('/', auth, permit('admin', 'doctor'), list);
router.get('/stats', auth, permit('admin', 'doctor'), getStats);
router.put('/:id/status', auth, permit('admin', 'doctor'), updateStatus);

module.exports = router;
