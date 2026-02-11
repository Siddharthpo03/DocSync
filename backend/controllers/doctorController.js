const Doctor = require('../models/Doctor');
const User = require('../models/User');

exports.createDoctor = async (req, res) => {
  const { userId, specialization, slots } = req.body;
  const user = await User.findByPk(userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const doctor = await Doctor.create({ userId, specialization, slots });
  res.json(doctor);
};

exports.setOnline = async (req, res) => {
  const doctor = await Doctor.findOne({ where: { userId: req.user.id } });
  if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
  doctor.online = !!req.body.online;
  await doctor.save();
  res.json({ message: 'Status updated', online: doctor.online });
};

exports.getMyProfile = async (req, res) => {
  const doctor = await Doctor.findOne({ where: { userId: req.user.id } });
  if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
  res.json(doctor);
};

exports.setAvailability = async (req, res) => {
  const doctor = await Doctor.findOne({ where: { userId: req.user.id } });
  if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
  if (req.body.online !== undefined) doctor.online = !!req.body.online;
  if (Array.isArray(req.body.slots)) doctor.slots = req.body.slots;
  await doctor.save();
  res.json({ message: 'Availability updated', doctor });
};

exports.getDoctorsBySpecialty = async (req, res) => {
  const { specialty, available } = req.query;
  const filter = {};
  if (specialty) filter.specialization = specialty;
  if (available === 'true' || available === '1') filter.online = true;
  const doctors = await Doctor.findAll({ where: filter, include: [{ model: User, attributes: ['name'] }] });
  res.json(doctors);
};
