const sequelize = require("./config/db");
const datatypes = require("sequelize");
const Users = require("./users");
const facultymentors_profile = sequelize.define(
    "facultymentors_profile",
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
       emp_id:{
                type: datatypes.STRING,
                allowNull: false
        },
        school:{
                type: datatypes.STRING,
                allowNull: false
        },
        designation:{
                type: datatypes.STRING,
                allowNull: false
        },
        entrpreneurhsip_exp:{
                type: datatypes.ENUM("yes", "no"),
                allowNull: false
        },
        area_of_expertise:{
                type: datatypes.STRING,
                allowNull: false
        },
        highest_qualification:{
                         type: datatypes.STRING,
                allowNull: false
        },
           area_of_interest:{
                         type: datatypes.STRING,
                allowNull: false
        },
        yearsofexperience:{
                type: datatypes.INTEGER,
                allowNull: false
        }
    },);
module.exports = facultymentors_profile;
        





     