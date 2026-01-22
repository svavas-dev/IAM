const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Users = require("../models/users");
const mentors_profile = require("../models/mentorsprofile");
const mentorProfileSchema = require("../validation/mentorprofile_validation");
const sequelize = require("../config/db");

const registerMentor = async (req, res) => {
    const t = await sequelize.transaction();

    try {
        // -------- Step 1: Validate request body --------
        const { error } = mentorProfileSchema(req.body);
        if (error) {
            return res.status(400).json({
                message: "Validation Failed",
                errors: error.details.map((d) => d.message),
            });
        }

        const { email, phone, password } = req.body;

        // -------- Step 2: Check if user already exists --------
        const existingUser = await Users.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        // -------- Step 3: Hash password --------
        const hashedPassword = await bcrypt.hash(password, 10);

        // -------- Step 4: Create User --------
        const newUser = await Users.create(
            {
                email,
                phone,
                password: hashedPassword,
                role: "MENTOR",
                isActive: true,
            },
            { transaction: t }
        );

        // -------- Step 5: Create Profile --------
        await mentors_profile.create(
            {
                userId: newUser.id,
                Firstname: req.body.Firstname,
                middlename: req.body.middlename,
                lastname: req.body.lastname,

                addressline1: req.body.addressline1,
                addressline2: req.body.addressline2,

                district: req.body.district,
                city: req.body.city,
                state: req.body.state,
                country: req.body.country,
                pincode: req.body.pincode,

                gender: req.body.gender,

                organization: req.body.organization,
                designation: req.body.designation,
                entrpreneurhsip_exp: req.body.entrpreneurhsip_exp,
                area_of_expertise: req.body.area_of_expertise,
                yearsofexperience: req.body.yearsofexperience,


            },
            { transaction: t }
        );

        // -------- Step 6: Commit transaction --------
        await t.commit();

        // -------- Step 7: Create JWT token --------
        const token = jwt.sign(
            { id: newUser.id, role: newUser.role },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(201).json({
            message: "Mentor registered successfully",
            token,
            user: {
                id: newUser.id,
                email: newUser.email,
                phone: newUser.phone,
                role: newUser.role,
            },
        });
    } catch (err) {
        await t.rollback();
        console.error("Registration error:", err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

module.exports = {
    registerMentor,
};
