const Users = require("./users");
const teamsprofile = require("./teamsprofile");
const OTP = require("./otp")
// const mentorsprofile = require("./mentorsprofile");
// const facultymentorsprofile = require("./facultymentorsprofile");

// Teams
Users.hasOne(teamsprofile, {
  foreignKey: "userId",
  as: "teamProfile"
});

teamsprofile.belongsTo(Users, {
  foreignKey: "userId",
  as: "user"
});

// // Mentors
// Users.hasOne(mentorsprofile, {
//   foreignKey: "userId",
//   as: "mentorProfile"
// });

// mentorsprofile.belongsTo(Users, {
//   foreignKey: "userId",
//   as: "user"
// });

// // Faculty Mentors
// Users.hasOne(facultymentorsprofile, {
//   foreignKey: "userId",
//   as: "facultyMentorProfile"
// });

// facultymentorsprofile.belongsTo(Users, {
//   foreignKey: "userId",
//   as: "user"
// });

module.exports = {
  Users,
  teamsprofile,
  OTP
//   mentorsprofile,
//   facultymentorsprofile
};
