const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const Doctor = sequelize.define('Doctor', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    references: { model: User, key: 'id' },
    allowNull: false
  },
  specialization: {
    type: DataTypes.ENUM('cardiology', 'ortho', 'dermat', 'general'),
    defaultValue: 'general'
  },
  online: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  slots: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  bio: DataTypes.TEXT,
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'doctors'
});

Doctor.belongsTo(User, { foreignKey: 'userId' });

module.exports = Doctor;
