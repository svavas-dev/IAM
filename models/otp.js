const sequelize = require("../config/db");
const datatypes = require("sequelize");

const OTP = sequelize.define("otp", {
  userId: {
    type: datatypes.UUID,
    allowNull: false
  },
  otp: {
    type: datatypes.STRING,
    allowNull: false
  },
  expiresAt: {
    type: datatypes.DATE,
    allowNull: false
  }
});

module.exports = OTP;