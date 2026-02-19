const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth.middleware");

const {
  updateMyProfile,
  getMyProfile,
  getUsersByUsername,
  searchUsers,
  getProfileByUserId,
getUsersByIds
} = require("../controllers/teamsprofile.controller");

/**
 * 🔍 Search users by username (partial match)
 * Example: GET /users/search?username=nit
 */
router.get("/users/search", auth, getUsersByUsername);

/**
 * 👤 Get profile card preview by userId
 * Example: GET /users/123/preview
 */
router.get("/profile/me", auth, getMyProfile);
router.put("/profile/me", auth, updateMyProfile);
router.get("/profile/:userId", auth, getProfileByUserId);
router.get("/users/search", auth, searchUsers);
router.post("/users/bulk", auth, getUsersByIds);


module.exports = router;
