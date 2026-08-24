const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "mysql",
  logging: false,

  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

sequelize.authenticate()
  .then(() => {
    console.log("✅ IAM database connected");
  })
  .catch((err) => {
    console.error("❌ IAM database connection failed:", err);
  });

module.exports = sequelize;