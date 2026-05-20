const Referral = require('../models/Referral');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

exports.create = async (req, res) => {
  const { studentId, appointmentId, reason, hospitalName, hospitalAddress, urgency, notes } = req.body;
  if (!studentId || !reason?.trim() || !hospitalName?.trim()) {
    return res.status(400).json({ message: 'Patient, reason, and hospital name are required' });
  }
  const doctor = await Doctor.findOne({ where: { userId: req.user.id } });
  if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
  const student = await User.findByPk(studentId, { attributes: ['id', 'name'] });
  if (!student) return res.status(404).json({ message: 'Patient not found' });
  const validUrgency = ['critical', 'urgent', 'routine'].includes(urgency) ? urgency : 'urgent';
  try {
    const referral = await Referral.create({
      studentId,
      doctorId: doctor.id,
      appointmentId: appointmentId || null,
      reason: reason.trim(),
      hospitalName: hospitalName.trim(),
      hospitalAddress: hospitalAddress?.trim() || null,
      urgency: validUrgency,
      notes: notes?.trim() || null
    });
    const populated = await Referral.findByPk(referral.id, {
      include: [
        { model: User, as: 'student', attributes: ['id', 'name', 'email', 'rollNumber', 'phone'] }
      ]
    });
    res.status(201).json({
      message: 'Referral created. Patient should visit the specified facility immediately.',
      referral: populated
    });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to create referral' });
  }
};

exports.listForPatient = async (req, res) => {
  const referrals = await Referral.findAll({
    where: { studentId: req.user.id },
    include: [
      { model: Doctor, include: [{ model: User, attributes: ['name', 'email'] }] },
      { model: Appointment, attributes: ['id', 'datetime', 'status'] }
    ],
    order: [['createdAt', 'DESC']]
  });
  res.json(referrals);
};

exports.listForDoctor = async (req, res) => {
  const doctor = await Doctor.findOne({ where: { userId: req.user.id } });
  if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
  const referrals = await Referral.findAll({
    where: { doctorId: doctor.id },
    include: [
      { model: User, as: 'student', attributes: ['id', 'name', 'email', 'rollNumber', 'phone'] }
    ],
    order: [['createdAt', 'DESC']]
  });
  res.json(referrals);
};
