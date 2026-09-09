const express = require("express");
const router = express.Router();
const { registerTeam } = require("../controllers/teamsprofile.controller");
const authController = require("../controllers/usersauth.controller");
const { authLimiter, mailLimiter } = require("../middleware/rateLimitter");

// Pass the controller function directly
router.post("/signup", registerTeam);

router.post("/login", authLimiter, authController.login);
router.post("/forgot-password", mailLimiter, authController.forgotPassword);
router.post("/reset-password", authLimiter, authController.resetPassword);

router.post("/request-otp", mailLimiter, authController.requestOTP);
router.post("/verify-otp", authLimiter, authController.verifyOTP);
router.post("/oauth-login", authLimiter, authController.oauthLogin);
module.exports = router;
