require("dotenv").config();
const express = require("express");
const app = express();
const cors = require("cors");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const morgan = require("morgan");
// DB connection
const sequelize = require("./config/db");
console.log(sequelize ? "DB loaded ✅" : "❌");
// Routes
const authRoutes = require("./routes/auth.routes");
const teamsProfileRoutes = require("./routes/team.routes");
const mentorsProfileRoutes = require("./routes/mentor.routes");
// Middlewares


// app.use(
//   cors({
//     origin: "http://localhost:5173", // frontend URL
//     credentials: true,               // allow cookies/auth
//   })
// );

app.use(express.json());
app.set("trust proxy", 1);
app.use(express.urlencoded({ extended: false }));
app.use(morgan("combined", {
  stream: {
    write: (message) => console.log(message.trim())
  }}));
// Health Check
app.get("/", (req, res) => {
    res.send("IAM Service is running...");
});

// Swagger setup
const swaggerOptions = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "IAM Microservice API",
            version: "1.0.0",
            description: "API documentation for IAM microservice",
        },
        servers: [
            {
                url: `http://localhost:${process.env.PORT || 5000}`, // dynamic port
            },
        ],
    },
    apis: ["./routes/*.js"], // Path to your route files
};
require("./models");

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Mount Routes
app.use("/api/auth", authRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/teamsprofile", teamsProfileRoutes);
app.use("/api/mentorsprofile", mentorsProfileRoutes);
// Global Error Handler
app.use((err, req, res, next) => {
    console.error("Server Error:", err);
    res.status(500).json({ message: "Internal Server Error" });
});

// Connect to DB and start server
sequelize.authenticate()
    .then(() => {
        console.log("✓ Database connected");

        // Sync models (optional—but good in dev)
        return sequelize.sync();
    })
    .then(() => {
        const PORT = process.env.PORT || 5000;
        app.listen(PORT, () => {
            console.log(`IAM Service running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Unable to connect to the database:", err);
    });
