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

    const profileJson = profile.toJSON();
    return res.status(200).json({
      email: user?.email || null,
      ...profileJson,
      areas_of_expertise: profileJson.area_of_expertise
        ? (profileJson.area_of_expertise.includes(',') ? profileJson.area_of_expertise.split(',').map((s) => s.trim()) : [profileJson.area_of_expertise])
        : []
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

    const profileJson = profile.toJSON();
    return res.status(200).json({
      email: user?.email || null,
      ...profileJson,
      areas_of_expertise: profileJson.area_of_expertise
        ? (profileJson.area_of_expertise.includes(',') ? profileJson.area_of_expertise.split(',').map((s) => s.trim()) : [profileJson.area_of_expertise])
        : []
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
      "mentor_type",
      "Firstname",
      "middlename",
      "lastname",
      "gender",
      "contact_number",
      "country",
      "state",
      "city",
      "pincode",
      "about",
      "primary_discipline",
      "yearsofexperience",
      "years_of_experience",
      "areas_of_expertise",
      "area_of_expertise",
      "mentorship_areas",
      "links",
      "profilePhoto",

      // Faculty Mentor fields
      "institution",
      "department",
      "highest_qualification",
      "emp_id",
      "publications",

      // Industry Mentor fields
      "organization",
      "industry_sector",
      "designation",
      "company_location",
      "entrpreneurhsip_exp",
      "key_achievements",
    ];

    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    // Support years_of_experience alias
    if (updateData.years_of_experience !== undefined) {
      if (updateData.yearsofexperience === undefined) {
        updateData.yearsofexperience = Number(updateData.years_of_experience) || 0;
      }
      delete updateData.years_of_experience;
    }

    // Support areas_of_expertise alias
    if (updateData.areas_of_expertise !== undefined) {
      if (updateData.area_of_expertise === undefined) {
        updateData.area_of_expertise = Array.isArray(updateData.areas_of_expertise)
          ? updateData.areas_of_expertise.join(', ')
          : String(updateData.areas_of_expertise);
      }
      delete updateData.areas_of_expertise;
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

    let profile = await MentorsProfile.findOne({
      where: { userId }
    });

    /* --------------------------------------------
       FIRST TIME PROFILE CREATION
    --------------------------------------------- */
    if (!profile) {
      profile = await MentorsProfile.create({
        userId,
        Firstname: req.body.Firstname || req.body.firstname || 'Mentor',
        lastname: req.body.lastname || req.body.Lastname || '',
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
    // PERMANENT LOCK: Once mentor_type is set, it cannot be changed later while editing
    if (profile.mentor_type && (profile.mentor_type === 'faculty' || profile.mentor_type === 'industry')) {
      delete updateData.mentor_type;
    }

    await profile.update(updateData);

    return res.status(200).json({
      success: true,
      message: "Mentor profile updated successfully",
      data: profile
    });

  } catch (err) {
    console.error("Update mentor profile error:", err);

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