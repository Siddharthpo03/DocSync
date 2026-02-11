const express = require('express');
const router = express.Router();
const { register, verifyOTP, login, requestPasswordReset, resetPassword, getSecurityQuestions, verifySecurityAnswers } = require('../controllers/authController');
const { validate, studentRegisterSchema } = require('../middleware/validation');
const upload = require('../middleware/upload');

const handleMulterError = (err, req, res, next) => {
  if (err) {
    return res.status(400).json({ message: err.message || 'File upload failed' });
  }
  next();
};

router.post('/register', upload.single('profileImage'), handleMulterError, validate(studentRegisterSchema), register);
router.post('/verify-otp', verifyOTP);
router.post('/login', login);
router.get('/security-questions', getSecurityQuestions);
router.post('/request-password-reset', requestPasswordReset);
router.post('/verify-security-answers', verifySecurityAnswers);
router.post('/reset-password', resetPassword);

module.exports = router;
