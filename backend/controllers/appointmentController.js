const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { validateBookingTime } = require('../utils/booking');

exports.book = async (req, res) => {
  const { doctorId, datetime, mode } = req.body;
  const doctor = await Doctor.findByPk(doctorId, { include: [{ model: User, attributes: ['name', 'email'] }] });
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
  if (!doctor.online) {
    return res.status(400).json({ message: 'This doctor is not available for booking', code: 'DOCTOR_UNAVAILABLE' });
  }

  const validation = validateBookingTime(datetime);

  if (validation.outside) {
    return res.status(400).json({
      message: validation.reason || 'Booking outside hospital hours. Mon–Fri: 8 AM–8 PM, Sat–Sun: 8 AM–12 PM.',
      code: 'OUTSIDE_HOURS'
    });
  }

  const appt = await Appointment.create({
    studentId: req.user.id,
    doctorId: doctor.id,
    datetime,
    mode
  });
  res.json({
    message: 'Appointment booked',
    appointment: appt
  });
};

exports.listForUser = async (req, res) => {
  const appts = await Appointment.findAll({
    where: { studentId: req.user.id },
    include: [{ model: Doctor, include: [{ model: User, attributes: ['id', 'name'] }] }]
  });
  res.json(appts);
};

exports.requestAfterHours = async (req, res) => {
  const { doctorId } = req.body;
  const doctor = await Doctor.findByPk(doctorId, { include: [{ model: User, attributes: ['email', 'name'] }] });
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
  const student = await User.findByPk(req.user.id, { attributes: ['name', 'email', 'rollNumber'] });
  if (!student) return res.status(404).json({ message: 'User not found' });

  const { sendDoctorAfterHoursRequest } = require('../utils/email');
  await sendDoctorAfterHoursRequest(
    doctor.User?.email,
    student.name,
    student.email,
    student.rollNumber
  );
  res.json({
    message: 'Request sent to doctor. If they are free, they may contact you.',
    doctorName: doctor.User?.name
  });
};

exports.listForDoctor = async (req, res) => {
  const doctor = await Doctor.findOne({ where: { userId: req.user.id } });
  if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
  const appts = await Appointment.findAll({
    where: { doctorId: doctor.id },
    include: [{ model: User, as: 'student', attributes: ['name', 'email', 'rollNumber'] }]
  });
  res.json(appts);
};
