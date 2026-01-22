const jwt = require("jsonwebtoken");
const Users = require("../models/users.model.js");

module.exports = async (req, res, next) => {
    try {
        // 1. Get token from header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authorization token missing"
            });
        }

        const token = authHeader.split(" ")[1];

        // 2. Verify token
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(401).json({ message: "Invalid or expired token" });
        }

        // 3. Find user in DB
        const user = await Users.findByPk(decoded.id, {
            attributes: { exclude: ["password"] } // Don't send password
        });

        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        // 4. Attach user to req
        req.user = user;

        next();

    } catch (err) {
        console.error("Auth middleware error:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
};
