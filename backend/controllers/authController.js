const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { sendOTP } = require('../utils/email');

const OTP_STORE = new Map();

const SECURITY_QUESTIONS = [
  { id: 'pet', text: "What was your first pet's name?" },
  { id: 'mother_maiden', text: "What is your mother's maiden name?" },
  { id: 'birth_city', text: 'In which city were you born?' },
  { id: 'first_school', text: "What was your first school's name?" },
  { id: 'favorite_book', text: "What is your favorite book?" },
  { id: 'childhood_nickname', text: "What was your childhood nickname?" },
  { id: 'favorite_teacher', text: "What was your favorite teacher's name?" },
  { id: 'first_job', text: "What was your first job or internship?" }
];

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

exports.register = async (req, res) => {
  const { email } = req.body;
  const allowedDomains = ['nitw.ac.in', 'student.nitw.ac.in', 'gmail.com'];
  const isValidDomain = allowedDomains.some((d) => email.endsWith(`@${d}`));
  if (!isValidDomain) {
    return res.status(400).json({ message: 'Only university email (@nitw.ac.in, @student.nitw.ac.in) or Gmail (@gmail.com for testing) allowed' });
  }
  try {
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered. Please login instead.' });
    }
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(req.body.password, salt);
    const accountExpiry = new Date();
    accountExpiry.setFullYear(accountExpiry.getFullYear() + 1);
    const otp = generateOTP();
    const { password, ...rest } = req.body;
    const profileImage = req.file ? req.file.filename : null;
    OTP_STORE.set(email, {
      otp,
      formData: { ...rest, passwordHash, accountExpiry, profileImage }
    });
    console.log(`OTP for ${email}: ${otp}`);
    await sendOTP(email, otp);
    res.json({ message: 'OTP sent to your email. Verify to complete registration.' });
  } catch (err) {
    console.error('Register error:', err);
    const msg = err.message || 'Registration failed';
    res.status(500).json({ message: msg });
  }
};

exports.verifyOTP = async (req, res) => {
  const { email, otp, securityQuestion1, securityAnswer1, securityQuestion2, securityAnswer2 } = req.body;
  const stored = OTP_STORE.get(email);
  if (!stored) return res.status(400).json({ message: 'Invalid or expired OTP. Please register again.' });
  if (stored.otp !== otp) return res.status(400).json({ message: 'Invalid OTP' });
  if (!securityQuestion1 || !securityAnswer1 || !securityQuestion2 || !securityAnswer2) {
    return res.status(400).json({ message: 'Security questions and answers are required' });
  }
  try {
    const ans1Hash = await bcrypt.hash(String(securityAnswer1).trim().toLowerCase(), 10);
    const ans2Hash = await bcrypt.hash(String(securityAnswer2).trim().toLowerCase(), 10);
    const formData = { ...stored.formData };
    delete formData.securityAnswer1;
    delete formData.securityAnswer2;
    const user = await User.create({
      ...formData,
      securityQuestion1,
      securityAnswerHash1: ans1Hash,
      securityQuestion2,
      securityAnswerHash2: ans2Hash,
      otpVerified: true
    });
    if (user.role === 'doctor') {
      await Doctor.findOrCreate({
        where: { userId: user.id },
        defaults: { specialization: 'general' }
      });
    }
    OTP_STORE.delete(email);
    res.json({ message: 'Email verified. You can now login.' });
  } catch (err) {
    console.error('Verify OTP error:', err);
    const msg = err.message || 'Registration failed. Please try again.';
    res.status(500).json({ message: msg });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      role: user.role,
      rollNumber: user.rollNumber,
      bloodGroup: user.bloodGroup,
      email: user.email,
      age: user.age,
      gender: user.gender
    }
  });
};

exports.getSecurityQuestions = async (req, res) => {
  res.json({ questions: SECURITY_QUESTIONS });
};

exports.verifySecurityAnswers = async (req, res) => {
  const { email, answer1, answer2 } = req.body;
  const user = await User.findOne({
    where: { email },
    attributes: ['id', 'securityQuestion1', 'securityAnswerHash1', 'securityQuestion2', 'securityAnswerHash2']
  });
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (!user.securityQuestion1 || !user.securityAnswerHash1) {
    return res.status(400).json({ message: 'Security questions not set. Please contact admin.' });
  }
  const a1 = await bcrypt.compare(String(answer1 || '').trim().toLowerCase(), user.securityAnswerHash1);
  const a2 = await bcrypt.compare(String(answer2 || '').trim().toLowerCase(), user.securityAnswerHash2);
  if (!a1 || !a2) return res.status(400).json({ message: 'Incorrect answers' });
  const otp = generateOTP();
  OTP_STORE.set(email, otp);
  console.log(`Reset OTP for ${email}: ${otp}`);
  await sendOTP(email, otp);
  res.json({ message: 'Answers verified. OTP sent to your email.', step: 'otp' });
};

exports.requestPasswordReset = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({
    where: { email },
    attributes: ['id', 'securityQuestion1', 'securityQuestion2']
  });
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (!user.securityQuestion1) {
    const otp = generateOTP();
    OTP_STORE.set(email, otp);
    console.log(`Reset OTP for ${email}: ${otp}`);
    await sendOTP(email, otp);
    return res.json({ message: 'OTP sent for password reset', useSecurityQuestions: false });
  }
  const q1 = SECURITY_QUESTIONS.find((q) => q.id === user.securityQuestion1);
  const q2 = SECURITY_QUESTIONS.find((q) => q.id === user.securityQuestion2);
  res.json({
    message: 'Answer your security questions',
    useSecurityQuestions: true,
    question1: q1?.text || user.securityQuestion1,
    question2: q2?.text || user.securityQuestion2
  });
};

exports.resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  const stored = OTP_STORE.get(email);
  if (!stored || stored !== otp) return res.status(400).json({ message: 'Invalid OTP' });
  const user = await User.findOne({ where: { email } });
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();
  OTP_STORE.delete(email);
  res.json({ message: 'Password reset successful' });
};
