const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  year: DataTypes.STRING,
  branch: DataTypes.STRING,
  gender: DataTypes.STRING,
  age: DataTypes.INTEGER,
  rollNumber: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  address: DataTypes.TEXT,
  phone: DataTypes.STRING,
  altPhone: DataTypes.STRING,
  bloodGroup: DataTypes.STRING,
  hostelName: DataTypes.STRING,
  hostelRoom: DataTypes.STRING,
  profileImage: DataTypes.STRING,
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('student', 'doctor', 'faculty', 'other', 'admin', 'pharmacy'),
    defaultValue: 'student'
  },
  roleOther: {
    type: DataTypes.STRING,
    allowNull: true
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  otpVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  accountExpiry: DataTypes.DATE,
  requestedPhone: DataTypes.STRING,
  securityQuestion1: DataTypes.STRING,
  securityAnswerHash1: DataTypes.STRING,
  securityQuestion2: DataTypes.STRING,
  securityAnswerHash2: DataTypes.STRING,
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  timestamps: false,
  tableName: 'users'
});

module.exports = User;
