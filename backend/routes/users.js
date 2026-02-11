const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { getProfile, updateProfile, requestPhoneChange, getExtensionStatus, requestExtension } = require('../controllers/usersController');

router.get('/me', auth, getProfile);
router.put('/me', auth, updateProfile);
router.post('/me/request-phone-change', auth, requestPhoneChange);
router.get('/extension-status', auth, getExtensionStatus);
router.post('/request-extension', auth, requestExtension);

module.exports = router;
