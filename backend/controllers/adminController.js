const { parse } = require('csv-parse/sync');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const Medicine = require('../models/Medicine');
const AccountExtensionRequest = require('../models/AccountExtensionRequest');
const Referral = require('../models/Referral');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

const ALLOWED_EMAIL_DOMAINS = ['nitw.ac.in', 'student.nitw.ac.in', 'gmail.com'];
const DEFAULT_IMPORT_PASSWORD = 'TempPass@123';

exports.getStats = async (req, res) => {
  try {
    const [users, doctors, appointments, prescriptions, medicines, lowStock] = await Promise.all([
      User.count(),
      Doctor.count(),
      Appointment.count({ where: { status: 'booked' } }),
      Prescription.count(),
      Medicine.count(),
      Medicine.count({ where: { quantity: { [Op.lte]: 10 } } })
    ]);
    const todayAppts = await Appointment.count({
      where: {
        status: 'booked',
        datetime: { [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)) }
      }
    });
    const pendingPhone = await User.count({ where: { requestedPhone: { [Op.ne]: null } } });
    res.json({
      users,
      doctors,
      appointments,
      prescriptions,
      medicines,
      lowStock,
      todayAppts,
      pendingPhone
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.listUsers = async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const where = {};
  if (role) where.role = role;
  const s = (search || '').trim();
  if (s) {
    const like = `%${s}%`;
    where[Op.or] = [
      { name: { [Op.iLike]: like } },
      { email: { [Op.iLike]: like } },
      { rollNumber: { [Op.iLike]: like } }
    ];
  }
  const offset = (Number(page) - 1) * Number(limit);
  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: { exclude: ['passwordHash'] },
    limit: Number(limit),
    offset,
    order: [['createdAt', 'DESC']]
  });
  res.json({ users: rows, total: count, page: Number(page), limit: Number(limit) });
};

exports.importUsersCSV = async (req, res) => {
  if (!req.file || !req.file.buffer) {
    return res.status(400).json({ message: 'No CSV file uploaded' });
  }
  try {
    const content = req.file.buffer.toString('utf-8');
    const records = parse(content, { columns: true, skip_empty_lines: true, trim: true, relax_column_count: true });
    const defaultPasswordHash = await bcrypt.hash(DEFAULT_IMPORT_PASSWORD, 10);
    const accountExpiry = new Date();
    accountExpiry.setFullYear(accountExpiry.getFullYear() + 1);

    const mapRow = (row) => {
      const get = (names) => {
        for (const n of names) {
          const v = row[n];
          if (v !== undefined && v !== null && String(v).trim() !== '') return String(v).trim();
        }
        return null;
      };
      return {
        name: get(['Name', 'name']) || '',
        email: (get(['Email', 'email']) || '').toLowerCase().trim(),
        role: (get(['Role', 'role']) || 'student').toLowerCase(),
        rollNumber: get(['Roll Number', 'RollNumber', 'rollNumber', 'roll_number']) || null,
        phone: get(['Phone', 'phone']) || null,
        year: get(['Year', 'year']) || null,
        branch: get(['Branch', 'branch']) || null,
        gender: get(['Gender', 'gender']) || null,
        age: (() => { const v = get(['Age', 'age']); return v ? parseInt(v, 10) : null; })(),
        bloodGroup: get(['Blood Group', 'BloodGroup', 'bloodGroup', 'blood_group']) || null,
        hostelName: get(['Hostel Name', 'HostelName', 'hostelName', 'hostel_name']) || null,
        hostelRoom: get(['Hostel Room', 'HostelRoom', 'hostelRoom', 'hostel_room']) || null,
        address: get(['Address', 'address']) || null,
        roleOther: get(['Role Other', 'roleOther', 'role_other']) || null
      };
    };

    const validRoles = ['student', 'doctor', 'faculty', 'other'];
    let created = 0;
    let skipped = 0;
    const errors = [];

    for (let i = 0; i < records.length; i++) {
      const r = mapRow(records[i]);
      const rowNum = i + 2;

      if (!r.email) {
        errors.push(`Row ${rowNum}: Email is required`);
        skipped++;
        continue;
      }
      const validDomain = ALLOWED_EMAIL_DOMAINS.some((d) => r.email.endsWith(`@${d}`));
      if (!validDomain) {
        errors.push(`Row ${rowNum} (${r.email}): Email must be @nitw.ac.in, @student.nitw.ac.in or @gmail.com`);
        skipped++;
        continue;
      }
      if (!r.name) {
        errors.push(`Row ${rowNum} (${r.email}): Name is required`);
        skipped++;
        continue;
      }
      if (!validRoles.includes(r.role)) {
        r.role = 'student';
      }
      if (r.role === 'other' && !r.roleOther) {
        r.roleOther = 'Imported';
      }

      const existing = await User.findOne({ where: { email: r.email } });
      if (existing) {
        errors.push(`Row ${rowNum} (${r.email}): Email already registered`);
        skipped++;
        continue;
      }

      try {
        await User.create({
          name: r.name,
          email: r.email,
          passwordHash: defaultPasswordHash,
          role: r.role,
          roleOther: r.roleOther,
          rollNumber: r.rollNumber,
          year: r.year,
          branch: r.branch,
          gender: r.gender,
          age: r.age,
          phone: r.phone,
          bloodGroup: r.bloodGroup,
          hostelName: r.hostelName,
          hostelRoom: r.hostelRoom,
          address: r.address,
          accountExpiry,
          otpVerified: true
        });
        created++;
      } catch (err) {
        errors.push(`Row ${rowNum} (${r.email}): ${err.message || 'Create failed'}`);
        skipped++;
      }
    }

    res.json({
      message: `Import complete. Created: ${created}, Skipped: ${skipped}`,
      created,
      skipped,
      errors: errors.slice(0, 20)
    });
  } catch (err) {
    console.error('importUsersCSV error:', err);
    res.status(500).json({ message: err.message || 'CSV import failed' });
  }
};

exports.toggleUserActive = async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.role === 'admin') return res.status(403).json({ message: 'Cannot deactivate admin' });
  user.isActive = !user.isActive;
  await user.save();
  res.json({ message: user.isActive ? 'User activated' : 'User deactivated', user });
};

exports.listAllDoctors = async (req, res) => {
  const doctors = await Doctor.findAll({
    include: [{ model: User, attributes: ['id', 'name', 'email', 'phone', 'isActive'] }]
  });
  res.json(doctors);
};

exports.syncDoctorProfiles = async (req, res) => {
  try {
    const doctorUsers = await User.findAll({ where: { role: 'doctor' } });
    let created = 0;
    for (const u of doctorUsers) {
      const [, wasCreated] = await Doctor.findOrCreate({
        where: { userId: u.id },
        defaults: { specialization: 'general' }
      });
      if (wasCreated) created++;
    }
    res.json({ message: `Synced. Created ${created} new doctor profile(s).`, total: doctorUsers.length });
  } catch (err) {
    console.error('syncDoctorProfiles error:', err);
    res.status(500).json({ message: err.message || 'Sync failed' });
  }
};

exports.approvePhoneChange = async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (!user.requestedPhone) return res.status(400).json({ message: 'No phone change requested' });
  user.phone = user.requestedPhone;
  user.requestedPhone = null;
  await user.save();
  res.json({ message: 'Phone updated', user });
};

exports.rejectPhoneChange = async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.requestedPhone = null;
  await user.save();
  res.json({ message: 'Phone change rejected', user });
};

exports.listPendingPhoneChanges = async (req, res) => {
  const users = await User.findAll({
    where: sequelize.literal('"requestedPhone" IS NOT NULL'),
    attributes: { exclude: ['passwordHash'] }
  });
  res.json(users);
};

// List all appointments (admin)
exports.listAllAppointments = async (req, res) => {
  const { dateFrom, dateTo, status, doctorId, page = 1, limit = 20 } = req.query;
  const where = {};
  if (status) where.status = status;
  if (doctorId) where.doctorId = doctorId;
  if (dateFrom || dateTo) {
    where.datetime = {};
    if (dateFrom) where.datetime[Op.gte] = new Date(dateFrom);
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      where.datetime[Op.lte] = end;
    }
  }
  const offset = (Number(page) - 1) * Number(limit);
  const { count, rows } = await Appointment.findAndCountAll({
    where,
    include: [
      { model: User, as: 'student', attributes: ['id', 'name', 'email', 'rollNumber'] },
      { model: Doctor, include: [{ model: User, attributes: ['name'] }] }
    ],
    limit: Number(limit),
    offset,
    order: [['datetime', 'DESC']]
  });
  res.json({ appointments: rows, total: count, page: Number(page), limit: Number(limit) });
};

// Analytics data for charts
exports.getAnalytics = async (req, res) => {
  try {
    const days = 7;
    const appointmentTrend = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      const count = await Appointment.count({
        where: {
          datetime: { [Op.gte]: d, [Op.lt]: next }
        }
      });
      appointmentTrend.push({
        date: d.toISOString().split('T')[0],
        label: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
        count
      });
    }
    const roleCounts = await User.findAll({
      attributes: ['role'],
      where: { role: { [Op.ne]: 'admin' } }
    });
    const byRole = roleCounts.reduce((acc, u) => {
      acc[u.role] = (acc[u.role] || 0) + 1;
      return acc;
    }, {});
    const totalAppointments = await Appointment.count();
    const completedAppts = await Appointment.count({ where: { status: 'completed' } });
    const completedRate = totalAppointments ? Math.round((completedAppts / totalAppointments) * 100) : 0;
    res.json({
      appointmentTrend,
      usersByRole: byRole,
      totalAppointments,
      completedAppts,
      completedRate
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Recent activity (appointments + new users)
exports.getRecentActivity = async (req, res) => {
  try {
    const [recentAppointments, recentUsers] = await Promise.all([
      Appointment.findAll({
        include: [
          { model: User, as: 'student', attributes: ['name'] },
          { model: Doctor, include: [{ model: User, attributes: ['name'] }] }
        ],
        order: [['createdAt', 'DESC']],
        limit: 8
      }),
      User.findAll({
        where: { role: { [Op.ne]: 'admin' } },
        attributes: ['id', 'name', 'email', 'role', 'createdAt'],
        order: [['createdAt', 'DESC']],
        limit: 5
      })
    ]);
    res.json({ recentAppointments, recentUsers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// List all prescriptions (admin)
exports.listAllPrescriptions = async (req, res) => {
  const { page = 1, limit = 15 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const { count, rows } = await Prescription.findAndCountAll({
    include: [
      { model: User, as: 'doctor', attributes: ['name'] },
      { model: User, as: 'student', attributes: ['name', 'email', 'rollNumber'] }
    ],
    limit: Number(limit),
    offset,
    order: [['createdAt', 'DESC']]
  });
  res.json({ prescriptions: rows, total: count, page: Number(page), limit: Number(limit) });
};

// Update appointment status (admin - cancel/reschedule)
exports.updateAppointmentStatus = async (req, res) => {
  const appt = await Appointment.findByPk(req.params.id);
  if (!appt) return res.status(404).json({ message: 'Appointment not found' });
  const { status } = req.body;
  if (!['booked', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  appt.status = status;
  await appt.save();
  res.json({ message: 'Appointment updated', appointment: appt });
};

// Extension requests
exports.listExtensionRequests = async (req, res) => {
  const requests = await AccountExtensionRequest.findAll({
    where: { status: 'pending' },
    include: [{ model: User, attributes: ['id', 'name', 'email', 'rollNumber', 'role', 'accountExpiry'] }]
  });
  res.json(requests);
};

exports.approveExtension = async (req, res) => {
  const reqExt = await AccountExtensionRequest.findByPk(req.params.id);
  if (!reqExt) return res.status(404).json({ message: 'Extension request not found' });
  if (reqExt.status !== 'pending') return res.status(400).json({ message: 'Request already reviewed' });
  const user = await User.findByPk(reqExt.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const newExpiry = new Date();
  newExpiry.setFullYear(newExpiry.getFullYear() + 1);
  user.accountExpiry = newExpiry;
  await user.save();
  reqExt.status = 'approved';
  reqExt.reviewedAt = new Date();
  reqExt.reviewedBy = req.user.id;
  await reqExt.save();
  res.json({ message: 'Extension approved', user });
};

exports.rejectExtension = async (req, res) => {
  const reqExt = await AccountExtensionRequest.findByPk(req.params.id);
  if (!reqExt) return res.status(404).json({ message: 'Extension request not found' });
  if (reqExt.status !== 'pending') return res.status(400).json({ message: 'Request already reviewed' });
  reqExt.status = 'rejected';
  reqExt.reviewedAt = new Date();
  reqExt.reviewedBy = req.user.id;
  await reqExt.save();
  res.json({ message: 'Extension rejected' });
};

// List all referrals (admin)
exports.listReferrals = async (req, res) => {
  const referrals = await Referral.findAll({
    include: [
      { model: User, as: 'student', attributes: ['id', 'name', 'email', 'rollNumber'] },
      { model: Doctor, include: [{ model: User, attributes: ['name'] }] }
    ],
    order: [['createdAt', 'DESC']]
  });
  res.json(referrals);
};

// Admin control of doctor availability
exports.setDoctorAvailability = async (req, res) => {
  const doctor = await Doctor.findByPk(req.params.id);
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
  const { online, slots } = req.body;
  if (online !== undefined) doctor.online = !!online;
  if (Array.isArray(slots)) doctor.slots = slots;
  await doctor.save();
  res.json({ message: 'Doctor availability updated', doctor });
};
