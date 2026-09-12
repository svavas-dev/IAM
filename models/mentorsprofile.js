const sequelize = require("../config/db");
const datatypes = require("sequelize");
const Users = require("./users");
const mentors_profile = sequelize.define(
    "mentors_profile",
    {
        userId: {
            type: datatypes.UUID,
            allowNull: false,
            references: {
                model: Users,
                key: "id",
            },
            onDelete: "CASCADE",
        },
        mentor_type: {
            type: datatypes.ENUM("faculty", "industry"),
            allowNull: false,
            defaultValue: "industry",
        },
        Firstname: {
            type: datatypes.STRING,
            allowNull: false,
        },
        middlename: {
            type: datatypes.STRING,
            allowNull: true,
        },
        lastname: {
            type: datatypes.STRING,
            allowNull: false,
        },
        gender: {
            type: datatypes.ENUM('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'),
            allowNull: true,
        },
        contact_number: {
            type: datatypes.STRING,
            allowNull: true,
        },
        country: {
            type: datatypes.STRING,
            allowNull: true,
        },
        state: {
            type: datatypes.STRING,
            allowNull: true,
        },
        city: {
            type: datatypes.STRING,
            allowNull: true,
        },
        pincode: {
            type: datatypes.STRING,
            allowNull: true,
        },
        about: {
            type: datatypes.TEXT,
            allowNull: true,
        },
        primary_discipline: {
            type: datatypes.STRING,
            allowNull: true,
        },
        yearsofexperience: {
            type: datatypes.INTEGER,
            allowNull: true,
        },
        areas_of_expertise: {
            type: datatypes.JSON,
            allowNull: true,
        },
        area_of_expertise: {
            type: datatypes.STRING,
            allowNull: true,
        },
        mentorship_areas: {
            type: datatypes.JSON,
            allowNull: true,
        },
        links: {
            type: datatypes.JSON,
            allowNull: true,
        },
        profilePhoto: {
            type: datatypes.TEXT('long'),
            allowNull: true,
        },

        // Faculty Mentor Specific Fields
        institution: {
            type: datatypes.STRING,
            allowNull: true,
        },
        department: {
            type: datatypes.STRING,
            allowNull: true,
        },
        highest_qualification: {
            type: datatypes.STRING,
            allowNull: true,
        },
        emp_id: {
            type: datatypes.STRING,
            allowNull: true,
        },
        publications: {
            type: datatypes.TEXT,
            allowNull: true,
        },

        // Industry Mentor Specific Fields
        organization: {
            type: datatypes.STRING,
            allowNull: true,
        },
        industry_sector: {
            type: datatypes.STRING,
            allowNull: true,
        },
        designation: {
            type: datatypes.STRING,
            allowNull: true,
        },
        company_location: {
            type: datatypes.STRING,
            allowNull: true,
        },
        entrpreneurhsip_exp: {
            type: datatypes.STRING,
            allowNull: true,
        },
        key_achievements: {
            type: datatypes.TEXT,
            allowNull: true,
        },
    },);

module.exports = mentors_profile;
