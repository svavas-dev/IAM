const Users = require("../models/users");
const MentorsProfile = require("../models/mentorsprofile");

/* ============================================
   GET MY PROFILE
============================================ */

const getMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const [profile, user] = await Promise.all([
      MentorsProfile.findOne({
        where: { userId }
      }),

      Users.findByPk(userId, {
        attributes: ["email"]
      })
    ]);

    if (!profile) {
      return res.status(200).json({
        email: user?.email || null,

        Firstname: null,
        middlename: null,
        lastname: null,

        city: null,
        state: null,
        country: null,

        gender: null,

        organization: null,
        designation: null,

        entrpreneurhsip_exp: null,

        area_of_expertise: null,

        yearsofexperience: null
      });
    }

    return res.status(200).json({
      email: user?.email || null,
      ...profile.toJSON()
    });

  } catch (err) {
    console.error("Get mentor profile error:", err);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

/* ============================================
   GET PROFILE BY USER ID
============================================ */

const getProfileByUserId = async (req, res) => {
  try {

    const { userId } = req.params;

    const [profile, user] = await Promise.all([
      MentorsProfile.findOne({
        where: { userId }
      }),

      Users.findByPk(userId, {
        attributes: ["email"]
      })
    ]);

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found"
      });
    }

    return res.status(200).json({
      email: user?.email || null,
      ...profile.toJSON()
    });

  } catch (err) {

    console.error(
      "Get mentor profile by userId error:",
      err
    );

    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

/* ============================================
   CREATE / UPDATE MY PROFILE
============================================ */

const updateMyProfile = async (req, res) => {
  try {

    const userId = req.user.id;

    const allowedFields = [
      "Firstname",
      "middlename",
      "lastname",

      "city",
      "state",
      "country",

      "gender",

      "organization",
      "designation",

      "entrpreneurhsip_exp",

      "area_of_expertise",

      "yearsofexperience",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    let profile = await MentorsProfile.findOne({
      where: { userId }
    });

    /* --------------------------------------------
       FIRST TIME PROFILE CREATION
    --------------------------------------------- */

    if (!profile) {

      profile = await MentorsProfile.create({
        userId,
        ...updateData
      });

      return res.status(201).json({
        success: true,
        message: "Mentor profile created successfully",
        data: profile
      });
    }

    /* --------------------------------------------
       UPDATE EXISTING PROFILE
    --------------------------------------------- */

    await profile.update(updateData);

    return res.status(200).json({
      success: true,
      message: "Mentor profile updated successfully",
      data: profile
    });

  } catch (err) {

    console.error(
      "Update mentor profile error:",
      err
    );

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  getMyProfile,
  getProfileByUserId,
  updateMyProfile
};