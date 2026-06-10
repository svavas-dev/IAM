const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const mentorProfileController = require(
  "../controllers/mentorsprofile.controller"
);

router.get(
  "/me",
  authMiddleware,
  mentorProfileController.getMyProfile
);

router.put(
  "/me",
  authMiddleware,
  mentorProfileController.updateMyProfile
);

router.get(
  "/:userId",
  authMiddleware,
  mentorProfileController.getProfileByUserId
);

module.exports = router;