const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");
const Users = require("../models/users");
const TeamsProfile = require("../models/teamsprofile");
const TeamSignupSchema = require("../validation/teamsprofile.validation");

const sequelize = require("../config/db");

const registerTeam = async (req, res) => {
  const transaction = await sequelize.transaction();
console.log("HIT registerTeam");
console.log("REQ BODY:", req.body);

  try {
    // ---------- 1. Validate request ----------
    const { error } = TeamSignupSchema.validate(req.body);
    if (error) {
        console.log("Validation error:", error.details);
      return res.status(400).json({
        message: "Validation failed",
        errors: error.details.map(d => d.message),
      });
    }

    const { email, username, password } = req.body;

    // ---------- 2. Check existing user (email OR phone) ----------
    const existingUser = await Users.findOne({
      where: {
        [Op.or]: [{ email }],
      },
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User with this email or phone already exists",
      });
    }

 const existingUsername = await TeamsProfile.findOne({
      where: { username },
    });

    if (existingUsername) {
      return res.status(400).json({
        message: "Username already taken",
      });
    }


    // ---------- 4. Create user ----------
    const newUser = await Users.create(
      {
        email,
        
        password,
        role: "TEAM",        // locked to this signup
        isActive: true,
      },
      { transaction }
    );

    // ---------- 5. Create team profile ----------
   await TeamsProfile.create(
  {
    userId: newUser.id,

    Firstname: req.body.Firstname,
    middlename: req.body.middlename,
    lastname: req.body.lastname,
    username,
    addressline1: req.body.addressline1,
    addressline2: req.body.addressline2,

    district: req.body.district,
    city: req.body.city,
    state: req.body.state,
    country: req.body.country,
    pincode: req.body.pincode,

    gender: req.body.gender,

    collegeid: req.body.collegeid,
    institute: req.body.institute,
    school: req.body.school,
    course: req.body.course,
    branch: req.body.branch,
    yearofpassing: req.body.yearofpassing,
  },
  { transaction }
);

    // ---------- 6. Commit ----------
    await transaction.commit();

    // ---------- 7. Response (NO TOKEN) ----------
    return res.status(201).json({
      message: "Team registered successfully",
      user: {
        id: newUser.id,
        email: newUser.email,
        
        role: newUser.role,
      },
    });

  } catch (err) {
    await transaction.rollback();
    console.error("Team registration error:", err);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getUsersByUsername = async (req, res) => {
  try {
    const { username } = req.query;

    if (!username) {
      return res.status(400).json({
        message: "Username query is required",
      });
    }

    const profiles = await TeamsProfile.findAll({
      where: {
        username: {
          [Op.like]: `%${username}%`,
        },
      },
      include: [
        {
          model: Users,
          attributes: ["id"],
          where: { isActive: true },
        },
      ],
      attributes: [
        "username",
        "Firstname",
        "lastname",
        "institute",
      ],
      limit: 10,
    });

    const users = profiles.map(p => ({
      id: p.User.id,
      username: p.username,
      firstname: p.Firstname,
      lastname: p.lastname,
      institute: p.institute,
      role: p.User.role,
    }));

    return res.status(200).json({ users });

  } catch (err) {
    console.error("Error searching users:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
const getUserPreviewById = async (req, res) => {
  try {
    const { id } = req.params;

    const profile = await TeamsProfile.findOne({
      where: { userId: id },
      include: [
        {
          model: Users,
          attributes: ["id", "role"],
          where: { isActive: true },
        },
      ],
      attributes: [
        "username",
        "Firstname",
        "lastname",
        "institute",
      ],
    });

    if (!profile) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      id,
      username: profile.username,
      firstname: profile.Firstname,
      lastname: profile.lastname,
      institute: profile.institute,
      role: profile.User.role,
    });

  } catch (err) {
    console.error("Error fetching user preview:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  registerTeam,
  getUsersByUsername,
  getUserPreviewById,
};
