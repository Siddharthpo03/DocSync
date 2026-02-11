const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const AccountExtensionRequest = sequelize.define('AccountExtensionRequest', {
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
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  requestedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  reviewedAt: DataTypes.DATE,
  reviewedBy: DataTypes.UUID
}, {
  timestamps: false,
  tableName: 'account_extension_requests'
});

AccountExtensionRequest.belongsTo(User, { foreignKey: 'userId' });

module.exports = AccountExtensionRequest;
