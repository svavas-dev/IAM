const express = require("express");
const router = express.Router();

// Import the controller function correctly
const { registerMentor } = require("../controllers/mentorsprofile.controller");

/**
 * @openapi
 * /auth/Mentor-signup:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Register a new Mentor
 *     description: Creates a new Mentor profile and a user account
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - Firstname
 *               - lastname
 *               - district
 *               - city
 *               - state
 *               - country
 *               - pincode
 *               - gender
 *               - role
 * 
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "teamuser@gmail.com"
 *               password:
 *                 type: string
 *                 example: "Pass@123"
 *               Firstname:
 *                 type: string
 *                 example: "John"
 *               middlename:
 *                 type: string
 *                 example: "A"
 *               lastname:
 *                 type: string
 *                 example: "Doe"
 *               district:
 *                 type: string
 *                 example: "Central"
 *               city:
 *                 type: string
 *                 example: "New York"
 *               state:
 *                 type: string
 *                 example: "NY"
 *               country:
 *                 type: string
 *                 example: "USA"
 *               pincode:
 *                 type: string
 *                 example: "10001"
 *     responses:
 *       201:
 *         description: Mentor registered successfully
 *       400:
 *         description: Validation failed or user already exists
 *       500:
 *         description: Internal server error
 */

// Pass the controller function directly
router.post("/signup", registerMentor);

module.exports = router;
