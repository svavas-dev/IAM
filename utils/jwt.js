const jwt = require("jsonwebtoken");

exports.generateToken = (user, memberships = []) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      memberships: memberships.map((membership) => ({
        enterpriseId: membership.enterpriseId
      }))
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d"
    }
  );
};