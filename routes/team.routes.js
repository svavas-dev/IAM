const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth.middleware");

const {
  getUsersByUsername,
  getUserPreviewById,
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
router.get("/users/:id/preview", auth, getUserPreviewById);

module.exports = router;
