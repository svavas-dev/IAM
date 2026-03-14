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
  
 
        country:{
                type: datatypes.STRING,
            allowNull: true,
        },
        pincode:{
                type: datatypes.STRING,
            allowNull: true,
        },
        gender:{
                type: datatypes.ENUM('MALE', 'FEMALE', 'OTHER'),
            allowNull: true,
        },
    
        institute:{
                type: datatypes.STRING,
                allowNull: true
        },
     
        course:{
                type: datatypes.STRING,
                allowNull: true
        },
   
        yearofpassing:{
                type: datatypes.INTEGER,
                allowNull: true
        },
          about: datatypes.TEXT,
  skills: datatypes.JSON,
  links: datatypes.JSON,
  profilePhoto: datatypes.STRING,



    },);
module.exports = teamsprofile;
        





     