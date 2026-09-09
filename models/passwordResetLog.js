const sequelize = require("../config/db");
const datatypes = require("sequelize");

const PasswordResetLog = sequelize.define("password_reset_log", {
  id: {
    type: datatypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: datatypes.UUID,
    allowNull: false
  },
  email: {
    type: datatypes.STRING,
    allowNull: false
  }
}, {
  tableName: "password_reset_logs",
  timestamps: true,
  updatedAt: false // Only createdAt is needed
});

module.exports = PasswordResetLog;
