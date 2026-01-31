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
        middlename:{
            type:datatypes.STRING,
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
        addressline1:{
            type: datatypes.STRING,
            allowNull: true,

        },
        addressline2:{
            type: datatypes.STRING,
            allowNull: true,
        },
        district:{
               type: datatypes.STRING,
            allowNull: false,

        },
        city:{
               type: datatypes.STRING,
            allowNull: false,
        },
        state:{
               type: datatypes.STRING,
            allowNull: false,
        },
        country:{
                type: datatypes.STRING,
            allowNull: false,
        },
        pincode:{
                type: datatypes.STRING,
            allowNull: false,
        },
        gender:{
                type: datatypes.ENUM('MALE', 'FEMALE', 'OTHER'),
            allowNull: false,
        },
        collegeid:{
                type: datatypes.STRING,
            allowNull: false,
        },
        institute:{
                type: datatypes.STRING,
                allowNull: false
        },
        school:{
                type: datatypes.STRING,
                allowNull: false
        },
        course:{
                type: datatypes.STRING,
                allowNull: false
        },
        branch:{
                type: datatypes.STRING,
                allowNull: false
        },
        yearofpassing:{
                type: datatypes.INTEGER,
                allowNull: false
        },
          about: datatypes.TEXT,
  skills: datatypes.JSON,
  links: datatypes.JSON,
  profilePhoto: datatypes.STRING,



    },);
module.exports = teamsprofile;
        





     