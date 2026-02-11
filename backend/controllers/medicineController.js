const Medicine = require('../models/Medicine');

exports.list = async (req, res) => {
  const meds = await Medicine.findAll();
  res.json(meds);
};

exports.create = async (req, res) => {
  const med = await Medicine.create(req.body);
  res.json(med);
};

exports.update = async (req, res) => {
  const med = await Medicine.findByPk(req.params.id);
  if (!med) return res.status(404).json({ message: 'Not found' });
  await med.update(req.body);
  res.json(med);
};

exports.remove = async (req, res) => {
  const med = await Medicine.findByPk(req.params.id);
  if (med) await med.destroy();
  res.json({ message: 'Deleted' });
};
