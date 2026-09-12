const sequelize = require("../config/db");
const datatypes = require("sequelize");
const Users = require("./users");

const teamsprofile = sequelize.define(
    "teamsprofile",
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
        username: {
            type: datatypes.STRING,
            allowNull: true,
            unique: true,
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
        gender: {
            type: datatypes.ENUM('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'),
            allowNull: true,
        },
        contact_number: {
            type: datatypes.STRING,
            allowNull: true,
        },
        primary_discipline: {
            type: datatypes.STRING,
            allowNull: true,
        },
        institute: {
            type: datatypes.STRING,
            allowNull: true
        },
        course: {
            type: datatypes.STRING,
            allowNull: true
        },
        department: {
            type: datatypes.STRING,
            allowNull: true
        },
        academic_year: {
            type: datatypes.STRING,
            allowNull: true
        },
        yearofpassing: {
            type: datatypes.INTEGER,
            allowNull: true
        },
        about: datatypes.TEXT,
        skills: datatypes.JSON,
        domain_expertise: datatypes.JSON,
        languages: datatypes.JSON,
        project_experience: datatypes.TEXT,
        links: datatypes.JSON,
        profilePhoto: datatypes.TEXT('long'),



    },
);

module.exports = teamsprofile;
