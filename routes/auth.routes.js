const express = require("express");
const router = express.Router();
const { registerTeam } = require("../controllers/teamsprofile.controller");
const authController = require("../controllers/usersauth.controller");
const authLimiter = require("../middleware/rateLimitter");



// Pass the controller function directly
router.post("/signup",  registerTeam);

router.post("/login", authLimiter, authController.login);

module.exports = router;
