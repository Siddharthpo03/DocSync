const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');
const Doctor = require('./Doctor');
const Appointment = require('./Appointment');

const Prescription = sequelize.define('Prescription', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  appointmentId: {
    type: DataTypes.UUID,
    references: { model: Appointment, key: 'id' }
  },
  doctorId: {
    type: DataTypes.UUID,
    references: { model: User, key: 'id' }
  },
  studentId: {
    type: DataTypes.UUID,
    references: { model: User, key: 'id' }
  },
  medicines: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  notes: DataTypes.TEXT,
  sentToPharmacy: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'prescriptions'
});

Prescription.belongsTo(Appointment, { foreignKey: 'appointmentId' });
Prescription.belongsTo(User, { as: 'doctor', foreignKey: 'doctorId' });
Prescription.belongsTo(User, { as: 'student', foreignKey: 'studentId' });

module.exports = Prescription;
