const Prescription = require('../models/Prescription');
const Medicine = require('../models/Medicine');
const User = require('../models/User');
const sequelize = require('../config/database');

exports.listForUser = async (req, res) => {
  const prescriptions = await Prescription.findAll({
    where: { studentId: req.user.id },
    include: [{ model: User, as: 'doctor', attributes: ['name'] }]
  });
  res.json(prescriptions);
};

exports.create = async (req, res) => {
  const { appointmentId, medicines, notes } = req.body;
  // Validate stock
  for (const m of medicines) {
    if (m.medicineId) {
      const med = await Medicine.findByPk(m.medicineId);
      if (!med) return res.status(400).json({ message: `Medicine not found: ${m.name}` });
      if (med.quantity <= 0) return res.status(400).json({ message: `Out of stock: ${med.name}` });
    }
  }
  const pres = await Prescription.create({
    appointmentId,
    doctorId: req.user.id,
    studentId: req.body.studentId,
    medicines,
    notes,
  });
  res.json(pres);
};

exports.listForPharmacy = async (req, res) => {
  const prescriptions = await Prescription.findAll({
    where: { sentToPharmacy: true },
    include: [
      { model: User, as: 'doctor', attributes: ['id', 'name'] },
      { model: User, as: 'student', attributes: ['id', 'name', 'email', 'rollNumber', 'phone'] }
    ],
    order: [['createdAt', 'DESC']]
  });
  res.json(prescriptions);
};

exports.sendToPharmacy = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const pres = await Prescription.findByPk(req.params.id, { transaction: t });
    if (!pres) {
      await t.rollback();
      return res.status(404).json({ message: 'Prescription not found' });
    }
    // Mark as sent first so pharmacy always sees it
    await pres.update({ sentToPharmacy: true }, { transaction: t });
    // Decrement stock where medicine exists
    const meds = pres.medicines || [];
    for (const line of meds) {
      if (line.medicineId) {
        const med = await Medicine.findByPk(line.medicineId, { transaction: t });
        if (med) {
          med.quantity = Math.max(0, med.quantity - 1);
          await med.save({ transaction: t });
        }
      }
    }
    await t.commit();
    res.json({ message: 'Sent to pharmacy', prescription: pres });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ message: 'Error sending to pharmacy', error: err.message });
  }
};
