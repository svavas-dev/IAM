const { Users, teamsprofile, OTP, PasswordResetLog, EnterpriseMembership } = require("../models");
const sequelize = require("../config/db");
const { generateToken } = require("../utils/jwt");
const { Op } = require("sequelize");
const nodemailer = require("nodemailer");

async function ensurePasswordResetLogsTable() {
  try {
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS \`password_reset_logs\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`userId\` VARCHAR(36) NOT NULL,
        \`email\` VARCHAR(255) NOT NULL,
        \`createdAt\` DATETIME DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_prl_user_created (\`userId\`, \`createdAt\`),
        INDEX idx_prl_email_created (\`email\`, \`createdAt\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
  } catch (err) {
    console.warn("Notice ensuring password_reset_logs table:", err);
  }
}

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
  },

  login: async (req, res) => {
    try {
      const { loginId, password } = req.body;

      if (!loginId || !password) {
        return res.status(400).json({ message: "Email/username and password are required" });
      }

      const trimmedLoginId = loginId.trim();

      let user = await Users.findOne({
        where: { email: trimmedLoginId },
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
          where: { username: trimmedLoginId }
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

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (!user.password) {
        return res.status(400).json({
          message: "No password set for this account. Please use Forgot Password or social login."
        });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid credentials" });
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
          role: user.role || "team",
          enterprises: memberships.map((m) => ({
            enterpriseId: m.enterpriseId
          }))
        }
      });

    } catch (err) {
      console.error("LOGIN ERROR:", err);
      return res.status(500).json({ message: "Server error" });
    }
  },

  forgotPassword: async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email or username is required" });
      }

      const trimmedInput = email.trim();

      let user = await Users.findOne({
        where: { email: trimmedInput }
      });

      if (!user) {
        const profile = await teamsprofile.findOne({
          where: { username: trimmedInput }
        });
        if (profile) {
          user = await Users.findByPk(profile.userId);
        }
      }

      if (!user) {
        return res.status(404).json({ message: "Account with this email/username does not exist" });
      }

      // Generate 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

      await OTP.create({
        userId: user.id,
        otp,
        expiresAt: expires
      });

      // Send email using existing nodemailer transporter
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
        subject: "STHITIH Password Reset Code",
        html: `
          <div style="font-family: 'Helvetica Neue', Arial, sans-serif; padding: 28px; background-color: #FAF3E5; color: #2C1810; border-radius: 12px; max-width: 540px; margin: auto;">
            <div style="text-align: center; margin-bottom: 24px;">
              <h2 style="color: #2C1810; margin: 0; font-size: 24px; letter-spacing: 1px;">STHITIH</h2>
              <p style="color: #8B5A2B; margin: 4px 0 0 0; font-size: 14px;">Password Reset Request</p>
            </div>
            <div style="background-color: #ffffff; padding: 24px; border-radius: 8px; border: 1px solid #E8DCBE; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
              <p style="font-size: 15px; margin: 0 0 16px 0;">Hello,</p>
              <p style="font-size: 14px; line-height: 1.5; color: #4A3B32; margin: 0 0 20px 0;">
                We received a request to reset the password for your STHITIH account. Use the verification code below to proceed:
              </p>
              <div style="text-align: center; margin: 24px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #8B5A2B; background: #FAF3E5; padding: 12px 24px; border-radius: 8px; display: inline-block; border: 1px dashed #C66B3D;">
                  ${otp}
                </span>
              </div>
              <p style="font-size: 13px; color: #7A6B63; margin: 0 0 8px 0; text-align: center;">
                This code will expire in <b>10 minutes</b>.
              </p>

              <p style="font-size: 13px; color: #9A8B83; margin: 16px 0 0 0; text-align: center;">
                If you didn't request a password reset, you can safely ignore this email.
              </p>
            </div>
            <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #8B5A2B;">
              © ${new Date().getFullYear()} STHITIH. All rights reserved.
            </div>
          </div>
        `
      });

      return res.json({
        success: true,
        message: "Password reset code sent to your registered email."
      });

    } catch (err) {
      console.error("FORGOT PASSWORD ERROR:", err);
      return res.status(500).json({ message: "Server error" });
    }
  },

  resetPassword: async (req, res) => {
    try {
      const { email, otp, newPassword } = req.body;

      if (!email || !otp || !newPassword) {
        return res.status(400).json({ message: "Email, OTP code, and new password are required" });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters long" });
      }

      const trimmedInput = email.trim();

      let user = await Users.findOne({
        where: { email: trimmedInput }
      });

      if (!user) {
        const profile = await teamsprofile.findOne({
          where: { username: trimmedInput }
        });
        if (profile) {
          user = await Users.findByPk(profile.userId);
        }
      }

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const otpRecord = await OTP.findOne({
        where: {
          userId: user.id,
          otp: otp.toString().trim()
        },
        order: [["createdAt", "DESC"]]
      });

      if (!otpRecord) {
        return res.status(400).json({ message: "Invalid verification code" });
      }

      if (new Date() > otpRecord.expiresAt) {
        return res.status(400).json({ message: "Verification code has expired. Please request a new one." });
      }

      // Updating user password triggers the beforeUpdate hook in models/users.js which hashes it with bcrypt
      user.password = newPassword;
      await user.save();

      // Invalidate OTPs for this user
      await OTP.destroy({
        where: { userId: user.id }
      });

      return res.json({
        success: true,
        message: "Password reset successfully. You can now sign in with your new password."
      });

    } catch (err) {
      console.error("RESET PASSWORD ERROR:", err);
      return res.status(500).json({ message: "Server error" });
    }
  }
};