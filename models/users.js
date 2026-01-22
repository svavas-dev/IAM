const sequelize= require ('../config/db.js');
const datatypes = require ('sequelize');
const bcrypt = require ('bcryptjs');

const users = sequelize.define('users', {
    id: {
        type:datatypes.UUID,
        defaultValue: datatypes.UUIDV4,
        primaryKey: true
    },
    email: {
        type: datatypes.STRING,
        unique: true,
        allowNull: false,
        validate: {
            isEmail: true
        }
    },
//   phonenumber: {
//         type: datatypes.STRING,
//         allowNull: false,
//         validate: {
//             len: [10, 15] // More flexible phone validation
//         }
//     },
    password: {
        type: datatypes.STRING,
        allowNull: false
    },
    //  isActive: {
    //     type: datatypes.BOOLEAN,
    //     defaultValue: true
    // },
    // emailVerified: {
    //     type: datatypes.BOOLEAN,
    //     defaultValue: false
    },

{
    tableName: 'users',
    underscored: true,
    timestamps: true,
    paranoid: true,
    hooks: {
        beforeCreate: async (user) => {
            if (user.password) {
                user.password = await bcrypt.hash(user.password, 12);
            }
        },
        beforeUpdate: async (user) => {
            if (user.changed('password')) {
                user.password = await bcrypt.hash(user.password, 12);
            }
        }
    }
});

// Add instance method for password comparison
users.prototype.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = users;