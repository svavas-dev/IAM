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

function getIamTransporter() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const user = process.env.SMTP_USER || process.env.EMAIL;
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

  if (!host && !user) {
    return null;
  }

  if (host) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass
      }
    });
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass
    }
  });
}

function getIamFromAddress() {
  const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.EMAIL;
  const fromName = process.env.SMTP_FROM_NAME || "STHITIH Auth (No-Reply)";
  if (!fromEmail) return "";
  return `"${fromName}" <${fromEmail}>`;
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
    const transporter = getIamTransporter();
    const fromAddress = getIamFromAddress();

    if (!transporter || !fromAddress) {
      console.error("⚠️ [IAM-SMTP-CONFIG] SMTP credentials not configured in environment variables.");
      return res.status(503).json({
        success: false,
        message: "Server is busy, please try again later."
      });
    }

    try {
      await transporter.sendMail({
        from: fromAddress,
        to: user.email,
        subject: "Your Sthitih Login OTP Code",
        html: `
          <div style="font-family: Arial, sans-serif; padding: 24px; max-width: 520px; margin: auto; border: 1px solid #E8DFD1; border-radius: 12px; background-color: #FAF8F5;">
            <div style="text-align: center; margin-bottom: 20px;">
              <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: bold; background: #1B4332; color: #FFFFFF; padding: 3px 10px; border-radius: 20px;">
                Authentication • No-Reply
              </span>
              <h2 style="color: #1B4332; margin: 12px 0 4px 0;">STHITIH Login Verification</h2>
            </div>
            <p style="color: #2D3748; font-size: 14px;">Your one-time login verification code is:</p>
            <div style="background-color: #FFFFFF; border: 2px dashed #1B4332; border-radius: 10px; padding: 18px; text-align: center; margin: 20px 0;">
              <span style="font-family: monospace; font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #1B4332;">
                ${otp}
              </span>
            </div>
            <p style="color: #4A5568; font-size: 12px;">This code will expire in <b>5 minutes</b>.</p>
            <p style="color: #718096; font-size: 12px;">If you didn't request this code, please disregard this email.</p>
            <hr style="border: 0; border-top: 1px solid #E8DFD1; margin: 20px 0;" />
            <p style="color: #A0AEC0; font-size: 11px; text-align: center; margin: 0;">
              Automated message from Sthitih Auth. Please do not reply directly to this email.
            </p>
          </div>
        `
      });
    } catch (mailErr) {
      console.error("⚠️ [IAM-SMTP-ERROR] Failed to send OTP email:", mailErr);
      return res.status(503).json({
        success: false,
        message: "Server is busy, please try again later."
      });
    }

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

      // Send email using dynamic SMTP transporter
      const transporter = getIamTransporter();
      const fromAddress = getIamFromAddress();

      if (!transporter || !fromAddress) {
        console.error("⚠️ [IAM-SMTP-CONFIG] SMTP credentials not configured in environment variables.");
        return res.status(503).json({
          success: false,
          message: "Server is busy, please try again later."
        });
      }

      try {
        await transporter.sendMail({
          from: fromAddress,
          to: user.email,
          subject: "Your Sthitih Password Reset Code",
          html: `
            <div style="font-family: Arial, sans-serif; padding: 24px; max-width: 520px; margin: auto; border: 1px solid #E8DFD1; border-radius: 12px; background-color: #FAF8F5;">
              <div style="text-align: center; margin-bottom: 20px;">
                <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: bold; background: #1B4332; color: #FFFFFF; padding: 3px 10px; border-radius: 20px;">
                  Security • No-Reply
                </span>
                <h2 style="color: #1B4332; margin: 12px 0 4px 0;">STHITIH Password Reset</h2>
              </div>
              <p style="color: #2D3748; font-size: 14px;">We received a request to reset the password for your STHITIH account. Use the verification code below to proceed:</p>
              <div style="background-color: #FFFFFF; border: 2px dashed #1B4332; border-radius: 10px; padding: 18px; text-align: center; margin: 20px 0;">
                <span style="font-family: monospace; font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #1B4332;">
                  ${otp}
                </span>
              </div>
              <p style="color: #4A5568; font-size: 12px;">This code will expire in <b>10 minutes</b>.</p>
              <p style="color: #718096; font-size: 12px;">If you didn't request a password reset, you can safely ignore this email.</p>
              <hr style="border: 0; border-top: 1px solid #E8DFD1; margin: 20px 0;" />
              <p style="color: #A0AEC0; font-size: 11px; text-align: center; margin: 0;">
                Automated message from Sthitih Auth. Please do not reply directly to this email.
              </p>
            </div>
          `
        });
      } catch (mailErr) {
        console.error("⚠️ [IAM-SMTP-ERROR] Failed to send password reset email:", mailErr);
        return res.status(503).json({
          success: false,
          message: "Server is busy, please try again later."
        });
      }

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