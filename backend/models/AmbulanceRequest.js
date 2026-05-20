const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const AmbulanceRequest = sequelize.define('AmbulanceRequest', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  requesterId: {
    type: DataTypes.UUID,
    references: { model: User, key: 'id' },
    allowNull: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false
  },
  emergencyLevel: {
    type: DataTypes.ENUM('critical', 'moderate', 'non-urgent'),
    defaultValue: 'critical'
  },
  status: {
    type: DataTypes.ENUM('pending', 'dispatched', 'en_route', 'arrived', 'completed', 'cancelled'),
    defaultValue: 'pending'
  },
  assignedTo: {
    type: DataTypes.STRING,
    allowNull: true
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  respondedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'ambulance_requests'
});

AmbulanceRequest.belongsTo(User, { as: 'requester', foreignKey: 'requesterId' });

module.exports = AmbulanceRequest;
