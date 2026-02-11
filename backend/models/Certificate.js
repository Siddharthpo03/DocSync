const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const Certificate = sequelize.define('Certificate', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  studentId: {
    type: DataTypes.UUID,
    references: { model: User, key: 'id' }
  },
  doctorId: {
    type: DataTypes.UUID,
    references: { model: User, key: 'id' }
  },
  template: DataTypes.STRING,
  data: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  approved: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  verificationTimestamp: DataTypes.DATE,
  verificationDoctorId: DataTypes.UUID,
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'certificates'
});

Certificate.belongsTo(User, { as: 'student', foreignKey: 'studentId' });
Certificate.belongsTo(User, { as: 'doctor', foreignKey: 'doctorId' });

module.exports = Certificate;
