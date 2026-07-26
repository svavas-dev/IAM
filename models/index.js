const Users = require("./users");
const teamsprofile = require("./teamsprofile");
const OTP = require("./otp");
const EnterpriseMembership = require("./memberships");

// =========================
// Team Profile
// =========================

Users.hasOne(teamsprofile, {
  foreignKey: "userId",
  as: "teamProfile"
});

teamsprofile.belongsTo(Users, {
  foreignKey: "userId",
  as: "user"
});

// =========================
// Enterprise Memberships
// =========================

Users.hasMany(EnterpriseMembership, {
  foreignKey: "userId",
  as: "memberships"
});

EnterpriseMembership.belongsTo(Users, {
  foreignKey: "userId",
  as: "user"
});

// =========================
// Exports
// =========================

module.exports = {
  Users,
  teamsprofile,
  OTP,
  EnterpriseMembership
};