const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Doctor = require('./Doctor');
const Appointment = require('./Appointment');

const Referral = sequelize.define('Referral', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  studentId: {
    type: DataTypes.UUID,
    references: { model: User, key: 'id' },
    allowNull: false
  },
  doctorId: {
    type: DataTypes.UUID,
    references: { model: Doctor, key: 'id' },
    allowNull: false
  },
  appointmentId: {
    type: DataTypes.UUID,
    references: { model: Appointment, key: 'id' },
    allowNull: true
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: 'Why patient is being referred (critical condition, etc.)'
  },
  hospitalName: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Name of external hospital/facility'
  },
  hospitalAddress: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  urgency: {
    type: DataTypes.ENUM('critical', 'urgent', 'routine'),
    defaultValue: 'urgent'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'referrals'
});

Referral.belongsTo(User, { as: 'student', foreignKey: 'studentId' });
Referral.belongsTo(Doctor, { foreignKey: 'doctorId' });
Referral.belongsTo(Appointment, { foreignKey: 'appointmentId' });

module.exports = Referral;
