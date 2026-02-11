const User = require('../models/User');
const AccountExtensionRequest = require('../models/AccountExtensionRequest');
const { getExtensionWindowStatus } = require('../utils/accountExtension');

exports.getProfile = async (req, res) => {
  const user = await User.findByPk(req.user.id, { attributes: { exclude: ['passwordHash'] } });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

exports.updateProfile = async (req, res) => {
  const editable = ['age', 'hostelName', 'hostelRoom', 'address', 'altPhone'];
  const updates = {};
  editable.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
  await req.user.update(updates);
  res.json({ message: 'Profile updated', user: req.user });
};

exports.requestPhoneChange = async (req, res) => {
  const { newPhone } = req.body;
  req.user.requestedPhone = newPhone;
  await req.user.save();
  res.json({ message: 'Phone change requested, waiting for admin approval' });
};

exports.getExtensionStatus = async (req, res) => {
  const status = getExtensionWindowStatus();
  const pending = await AccountExtensionRequest.findOne({
    where: { userId: req.user.id, status: 'pending' }
  });
  const lastApproved = await AccountExtensionRequest.findOne({
    where: { userId: req.user.id, status: 'approved' },
    order: [['reviewedAt', 'DESC']]
  });
  res.json({
    ...status,
    hasPendingRequest: !!pending,
    lastApprovedAt: lastApproved?.reviewedAt || null
  });
};

exports.requestExtension = async (req, res) => {
  const { open } = getExtensionWindowStatus();
  if (!open) return res.status(400).json({ message: 'Extension window is closed. Extensions are allowed Apr 15 - May 31.' });
  const existing = await AccountExtensionRequest.findOne({
    where: { userId: req.user.id, status: 'pending' }
  });
  if (existing) return res.status(400).json({ message: 'You already have a pending extension request' });
  await AccountExtensionRequest.create({ userId: req.user.id });
  res.json({ message: 'Extension request submitted. Admin will review it.' });
};
