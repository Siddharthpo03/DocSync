const AmbulanceRequest = require('../models/AmbulanceRequest');
const User = require('../models/User');
const { Op } = require('sequelize');

exports.create = async (req, res) => {
  const { name, phone, location, emergency } = req.body;
  if (!name?.trim() || !phone?.trim() || !location?.trim()) {
    return res.status(400).json({ message: 'Name, phone, and location are required' });
  }
  const levelMap = { 'Yes': 'critical', 'Moderate': 'moderate', 'No': 'non-urgent' };
  try {
    const request = await AmbulanceRequest.create({
      requesterId: req.user.id,
      name: name.trim(),
      phone: phone.trim(),
      location: location.trim(),
      emergencyLevel: levelMap[emergency] || 'critical'
    });
    res.status(201).json({ message: 'Ambulance requested successfully', request });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to create ambulance request' });
  }
};

exports.list = async (req, res) => {
  try {
    const { status, emergency, page = 1, limit = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (emergency) where.emergencyLevel = emergency;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { rows, count } = await AmbulanceRequest.findAndCountAll({
      where,
      include: [{ model: User, as: 'requester', attributes: ['id', 'name', 'email', 'rollNumber', 'phone'] }],
      order: [
        ['status', 'ASC'],
        ['createdAt', 'DESC']
      ],
      limit: parseInt(limit),
      offset
    });
    res.json({ requests: rows, total: count });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to list ambulance requests' });
  }
};

exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status, notes, assignedTo } = req.body;
  const validStatuses = ['pending', 'dispatched', 'en_route', 'arrived', 'completed', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  try {
    const request = await AmbulanceRequest.findByPk(id);
    if (!request) return res.status(404).json({ message: 'Ambulance request not found' });
    const updates = { status };
    if (notes !== undefined) updates.notes = notes;
    if (assignedTo !== undefined) updates.assignedTo = assignedTo;
    if (['dispatched', 'en_route'].includes(status) && !request.respondedAt) {
      updates.respondedAt = new Date();
    }
    if (status === 'completed') updates.completedAt = new Date();
    await request.update(updates);
    const updated = await AmbulanceRequest.findByPk(id, {
      include: [{ model: User, as: 'requester', attributes: ['id', 'name', 'email', 'rollNumber', 'phone'] }]
    });
    res.json({ message: `Status updated to ${status}`, request: updated });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update status' });
  }
};

exports.listMy = async (req, res) => {
  try {
    const requests = await AmbulanceRequest.findAll({
      where: { requesterId: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: 10
    });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load your ambulance requests' });
  }
};

exports.getStats = async (req, res) => {
  try {
    const [pending, dispatched, enRoute, todayTotal] = await Promise.all([
      AmbulanceRequest.count({ where: { status: 'pending' } }),
      AmbulanceRequest.count({ where: { status: 'dispatched' } }),
      AmbulanceRequest.count({ where: { status: 'en_route' } }),
      AmbulanceRequest.count({
        where: {
          createdAt: { [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)) }
        }
      })
    ]);
    res.json({ pending, dispatched, enRoute, todayTotal, activeTotal: pending + dispatched + enRoute });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to get ambulance stats' });
  }
};
