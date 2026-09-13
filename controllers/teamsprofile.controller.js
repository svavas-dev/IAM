const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");
const Users = require("../models/users");
const TeamsProfile = require("../models/teamsprofile");
const MentorsProfile = require("../models/mentorsprofile");
const TeamSignupSchema = require("../validation/teamsprofile.validation");

const sequelize = require("../config/db");

const registerTeam = async (req, res) => {
  const transaction = await sequelize.transaction();
  console.log("HIT registerTeam for:", req.body?.email || req.body?.teamname || "new team");

  // Normalize case for firstname/Firstname and lastname/Lastname
  if (req.body.firstname && !req.body.Firstname) req.body.Firstname = req.body.firstname;
  if (!req.body.firstname && req.body.Firstname) req.body.firstname = req.body.Firstname;
  if (req.body.Lastname && !req.body.lastname) req.body.lastname = req.body.Lastname;
  if (!req.body.lastname && req.body.Lastname) req.body.Lastname = req.body.lastname;

  try {
    // ---------- 1. Validate request ----------
    const { error } = TeamSignupSchema.validate(req.body);
    if (error) {
      console.log("Validation error:", error.details);
      await transaction.rollback();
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
      transaction,
    });

    if (existingUser) {
      await transaction.rollback();
      return res.status(400).json({
        message: "User with this email or phone already exists",
      });
    }

    const existingUsername = await TeamsProfile.findOne({
      where: { username },
      transaction,
    });

    if (existingUsername) {
      await transaction.rollback();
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

    Firstname: req.body.Firstname || req.body.firstname || 'User',
    middlename: req.body.middlename || null,
    lastname: req.body.lastname || req.body.Lastname || '',
    username,
    addressline1: req.body.addressline1 || null,
    addressline2: req.body.addressline2 || null,

    district: req.body.district || null,
    city: req.body.city || null,
    state: req.body.state || null,
    country: req.body.country || null,
    pincode: req.body.pincode || null,

    gender: req.body.gender || null,

    collegeid: req.body.collegeid || null,
    institute: req.body.institute || null,
    school: req.body.school || null,
    course: req.body.course || null,
    branch: req.body.branch || null,
    yearofpassing: req.body.yearofpassing || null,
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
          as: "user",
          attributes: ["id"],
          // where: { isActive: true },
          required: true,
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


const users = profiles
  .filter(p => p.user)
  .map(p => ({
    id: p.user.id,
    username: p.username,
    firstname: p.Firstname,
    lastname: p.lastname,
    institute: p.institute,
    role: p.user.role,
  }));

    return res.status(200).json({ users });

  } catch (err) {
    console.error("Error searching users:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};


const getMyProfile = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const profile = await TeamsProfile.findOne({
      where: { userId }
    });

    res.set("Cache-Control", "no-store");

    return res.status(200).json(profile || { userId, Firstname: '', lastname: '', username: '' });
  } catch (err) {
    console.error("getMyProfile error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
const getProfileByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    let [profile, user] = await Promise.all([
      TeamsProfile.findOne({ where: { userId } }),
      Users.findByPk(userId, { attributes: ["id", "email"] }),
    ]);

    if (!profile) {
      profile = await MentorsProfile.findOne({ where: { userId } });
    }

    if (!profile) {
      if (user) {
        return res.json({
          userId: user.id,
          email: user.email,
          Firstname: user.email.split("@")[0],
          lastname: "",
          display_name: user.email.split("@")[0],
          is_profile_complete: false,
        });
      }
      return res.status(404).json({ message: "Profile not found" });
    }

    return res.json({
      ...profile.toJSON(),
      email: user?.email || null,
    });

  } catch (err) {
    console.error("GET PROFILE ERROR:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};


const updateMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Fields allowed to update
    const allowedFields = [
      "Firstname",
      "middlename",
      "lastname",
      "username",
      "country",
      "state",
      "city",
      "pincode",
      "gender",
      "contact_number",
      "primary_discipline",
      "institute",
      "course",
      "department",
      "academic_year",
      "yearofpassing",
      "about",
      "skills",
      "domain_expertise",
      "languages",
      "project_experience",
      "links",
      "profilePhoto",
    ];

    // Filter request body
    const updateData = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    // Profile photo size validation (500 KB limit ~ 700 KB in Base64)
    if (updateData.profilePhoto && typeof updateData.profilePhoto === 'string' && updateData.profilePhoto.startsWith('data:image')) {
      const approximateSizeInBytes = (updateData.profilePhoto.length * 3) / 4;
      if (approximateSizeInBytes > 512000) {
        return res.status(400).json({
          success: false,
          message: "Profile photo exceeds the 500 KB maximum limit.",
        });
      }
    }

    // 🔍 Find profile
    let profile = await TeamsProfile.findOne({
      where: { userId },
    });

    if (!profile) {
      profile = await TeamsProfile.create({
        userId,
        Firstname: req.body.Firstname || req.body.firstname || 'User',
        lastname: req.body.lastname || req.body.Lastname || '',
        ...updateData
      });
      return res.status(200).json({
        success: true,
        message: "Profile created successfully",
        data: profile,
      });
    }

    // 🔎 Check username uniqueness
    if (updateData.username) {
      const existingUsername = await TeamsProfile.findOne({
        where: { username: updateData.username },
      });

      if (existingUsername && existingUsername.userId !== userId) {
        return res.status(400).json({
          success: false,
          message: "Username already taken",
        });
      }
    }

    // ✏️ Update profile
    await profile.update(updateData);

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: profile,
    });

  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};



const searchUsers = async (req, res) => {
  const { username } = req.query;

  const users = await TeamsProfile.findAll({
    where: {
      username: { [Op.like]: `%${username}%` }
    }
  });

  res.json({ users });
};
const getUsersByIds = async (req, res) => {
  try {
    const { userIds } = req.body;

    if (!userIds || !Array.isArray(userIds)) {
      return res.status(400).json({
        success: false,
        message: "userIds array required",
      });
    }

    const users = await TeamsProfile.findAll({
      where: {
        userId: userIds,
      },
      attributes: ["userId", "Firstname",  "lastname"],
    });

    const formatted = users.map((u) => ({
      userId: u.userId,
      name: [u.Firstname, u.middlename, u.lastname]
        .filter(Boolean)
        .join(" "),
    }));

    return res.json({
      success: true,
      data: formatted,
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};


module.exports = {
  registerTeam,
  getUsersByUsername,
  getMyProfile,
  getProfileByUserId,
  updateMyProfile,
  searchUsers,
  getUsersByIds
};
