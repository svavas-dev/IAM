const sequelize = require("../config/db");
const { DataTypes } = require("sequelize");

const EnterpriseMembership = sequelize.define(
  "enterprise_memberships",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: false
    },

    enterpriseId: {
      type: DataTypes.UUID,
      allowNull: false
    },

    status: {
      type: DataTypes.ENUM(
        "ACTIVE",
        "SUSPENDED",
        "REVOKED"
      ),
      allowNull: false,
      defaultValue: "ACTIVE"
    },

    joinedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },

  },
  {
    tableName: "enterprise_memberships",
    underscored: true,
    timestamps: true
  }
);

module.exports = EnterpriseMembership;