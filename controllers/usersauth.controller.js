const { Users, teamsprofile, OTP, EnterpriseMembership } = require("../models");
const { generateToken } = require("../utils/jwt");
const { Op } = require("sequelize");
const nodemailer = require("nodemailer");

module.exports = {

requestOTP: async (req, res) => {
  try {

    const { loginId } = req.body;

    let user = await Users.findOne({
      where: { email: loginId },
      include: [
        {
          model: teamsprofile,
          as: "teamProfile",
          attributes: ["Firstname", "lastname", "username"]
        }
      ]
    });

    // If not found by email, search by username
    if (!user) {
      const profile = await teamsprofile.findOne({
        where: { username: loginId }
      });

      if (profile) {
        user = await Users.findByPk(profile.userId, {
          include: [
            {
              model: teamsprofile,
              as: "teamProfile",
              attributes: ["Firstname", "lastname", "username"]
            }
          ]
        });
      }
    }

    if (!user) return res.status(404).json({ message: "User not found" });

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 min expiry

    await OTP.create({
      userId: user.id,
      otp,
      expiresAt: expires
    });

    // Send email
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASS
      }
    });

await transporter.sendMail({
  from: `"STHITIH Auth" <${process.env.EMAIL}>`,
  to: user.email,
  subject: "Your Login OTP",
  html: `
    <div style="font-family: Arial, sans-serif; padding:20px;">
      <h2 style="color:#8B6949;">STHITIH Login Verification</h2>
      <p>Your one-time login code is:</p>
      <h1 style="letter-spacing:4px;">${otp}</h1>
      <p>This code will expire in <b>5 minutes</b>.</p>
      <p>If you didn't request this, you can ignore this email.</p>
    </div>
  `
});
    return res.json({
      success: true,
      message: "OTP sent to your registered email"
    });

  } catch (err) {
    console.error("OTP REQUEST ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
},

verifyOTP: async (req, res) => {
  try {
    const { loginId, otp } = req.body;

    let user = await Users.findOne({
      where: { email: loginId },
      include: [
        {
          model: teamsprofile,
          as: "teamProfile",
          attributes: ["Firstname", "lastname"]
        }
      ]
    });

    // If not found by email, search by username
    if (!user) {
      const profile = await teamsprofile.findOne({
        where: { username: loginId }
      });

      if (profile) {
        user = await Users.findByPk(profile.userId, {
          include: [
            {
              model: teamsprofile,
              as: "teamProfile",
              attributes: ["Firstname", "lastname"]
            }
          ]
        });
      }
    }

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const otpRecord = await OTP.findOne({
      where: {
        userId: user.id,
        otp
      },
      order: [["createdAt", "DESC"]]
    });

    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (new Date() > otpRecord.expiresAt) {
      return res.status(400).json({ message: "OTP expired" });
    }

    // Fetch active enterprise memberships
    const memberships = await EnterpriseMembership.findAll({
      where: {
        userId: user.id,
        status: "ACTIVE"
      },
      attributes: ["enterpriseId"]
    });

    const token = generateToken(user, memberships);

    let name = null;

    if (user.teamProfile) {
      name = `${user.teamProfile.Firstname} ${user.teamProfile.lastname}`;
    }

    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name,
        enterprises: memberships.map((m) => ({
          enterpriseId: m.enterpriseId
        }))
      }
    });

  } catch (err) {
    console.error("OTP VERIFY ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
},

oauthLogin: async (req, res) => {
  try {

    const { email, provider, providerId, firstname, lastname } = req.body;

    if (!email || !provider || !providerId) {
      return res.status(400).json({ message: "Invalid OAuth data" });
    }

    let user = await Users.findOne({
      where: { email },
      include: [{
        model: teamsprofile,
        as: "teamProfile",
        attributes: ["Firstname", "lastname"]
      }]
    });

    // If user does not exist → create
    if (!user) {

      user = await Users.create({
        email,
        provider,
        providerId,
        password: null
      });

      await teamsprofile.create({
        userId: user.id,
        Firstname: firstname || "User",
        lastname: lastname || ""
      });

      user = await Users.findByPk(user.id, {
        include: [{
          model: teamsprofile,
          as: "teamProfile",
          attributes: ["Firstname","lastname"]
        }]
      });

    }

    let name = null;
    let role = null;

    if (user.teamProfile) {
      name = `${user.teamProfile.Firstname} ${user.teamProfile.lastname}`;
      role = "team";
    }

    const token = generateToken(user);

    return res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name,
        role
      }
    });

  } catch (err) {
    console.error("OAUTH LOGIN ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
}
};