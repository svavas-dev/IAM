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

        addressline1: {
            type: datatypes.STRING,
            allowNull: true,

        },
        addressline2: {
            type: datatypes.STRING,
            allowNull: true,
        },
        district: {
            type: datatypes.STRING,
            allowNull: false,

        },
        city: {
            type: datatypes.STRING,
            allowNull: false,
        },
        state: {
            type: datatypes.STRING,
            allowNull: false,
        },
        country: {
            type: datatypes.STRING,
            allowNull: false,
        },
        pincode: {
            type: datatypes.STRING,
            allowNull: false,
        },
        gender: {
            type: datatypes.ENUM('MALE', 'FEMALE', 'OTHER'),
            allowNull: false,
        },

        organization: {
            type: datatypes.STRING,
            allowNull: false
        },
        designation: {
            type: datatypes.STRING,
            allowNull: false
        },
        entrpreneurhsip_exp: {
            type: datatypes.ENUM("Self-Startup", "Other-Startup"),
            allowNull: false
        },
        area_of_expertise: {
            type: datatypes.STRING,
            allowNull: false
        },
        yearsofexperience: {
            type: datatypes.INTEGER,
            allowNull: false
        }
    },);

module.exports = mentors_profile;





