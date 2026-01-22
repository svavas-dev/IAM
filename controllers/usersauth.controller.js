const { Users, teamsprofile } = require("../models");
const bcrypt = require("bcryptjs");
const { generateToken } = require("../utils/jwt");
const { Op } = require("sequelize");

module.exports = {
  login: async (req, res) => {
    try {
      const { loginId, password } = req.body;

      const user = await Users.findOne({
        where: {
          [Op.or]: [{ email: loginId }]
        },
        include: [
          {
            model: teamsprofile,      // ✅ ONLY THIS
            as: "teamProfile",
            attributes: ["Firstname", "lastname"]
          }
        ]
      });

      if (!user) return res.status(404).json({ message: "User not found" });

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ message: "Invalid password" });

      let name = null;
      let role = null;

      if (user.teamProfile) {
        name = `${user.teamProfile.Firstname} ${user.teamProfile.lastname}`;
        role = "team";
      }

      const token = generateToken(user);
console.log("LOGIN RESPONSE PAYLOAD →", {
  id: user.id,
  email: user.email,
  name,
  role
});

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
      console.error("LOGIN ERROR:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
};
