const Certificate = require('../models/Certificate');
const User = require('../models/User');

exports.listForUser = async (req, res) => {
  const certs = await Certificate.findAll({
    where: { studentId: req.user.id },
    include: [{ model: User, as: 'doctor', attributes: ['name'] }]
  });
  res.json(certs);
};

exports.create = async (req, res) => {
  const { studentId, template, data } = req.body;
  const cert = await Certificate.create({
    studentId,
    doctorId: req.user.id,
    template: template || 'default',
    data: data || {}
  });
  res.json(cert);
};

exports.approve = async (req, res) => {
  const cert = await Certificate.findByPk(req.params.id);
  if (!cert) return res.status(404).json({ message: 'Certificate not found' });
  cert.approved = true;
  cert.verificationTimestamp = new Date();
  cert.verificationDoctorId = req.user.id;
  await cert.save();
  res.json({ message: 'Certificate approved', certificate: cert });
};
