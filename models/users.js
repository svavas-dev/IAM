const sequelize = require('../config/db.js');
const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

const users = sequelize.define('users', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },

  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },

  password: {
    type: DataTypes.STRING,
    allowNull: true
  },

  provider: {
    type: DataTypes.ENUM('local','google','linkedin'),
    defaultValue: 'local'
  },

  providerId: {
    type: DataTypes.STRING,
    allowNull: true
  }

},{
  tableName: 'users',
  underscored: true,
  timestamps: true,
  paranoid: true,

  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        user.password = await bcrypt.hash(user.password, 12);
      }
    },

    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        user.password = await bcrypt.hash(user.password, 12);
      }
    }
  }
});

users.prototype.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = users;