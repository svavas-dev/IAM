const sequelize = require("../config/db");
const { DataTypes } = require("sequelize");

const EventMembership = sequelize.define(
  "event_memberships",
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

    tenantId: {
      type: DataTypes.UUID,
      allowNull: false
    },

    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "organization_admin"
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
    }
  },
  {
    tableName: "event_memberships",
    underscored: true,
    timestamps: true
  }
);

module.exports = EventMembership;
