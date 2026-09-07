require("dotenv").config();

const express = require("express");
const cors = require("cors");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const morgan = require("morgan");

// =========================================================
// APP
// =========================================================

const app = express();

// =========================================================
// DATABASE
// =========================================================

const sequelize = require("./config/db");
console.log(sequelize ? "DB loaded ✅" : "❌");

// =========================================================
// LOAD MODELS
// =========================================================

require("./models");

// =========================================================
// ROUTES
// =========================================================

const authRoutes = require("./routes/auth.routes");
const teamsProfileRoutes = require("./routes/team.routes");
const mentorsProfileRoutes = require("./routes/mentor.routes");

// =========================================================
// MIDDLEWARE
// =========================================================

const allowedOrigins = [
  "http://localhost:5173",
  "https://sthitih.com",
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json());

app.use(express.urlencoded({ extended: false }));

app.set("trust proxy", 1);

app.use(
  morgan("combined", {
    stream: {
      write: (message) => console.log(message.trim()),
    },
  })
);

// =========================================================
// HEALTH CHECK
// =========================================================

app.get("/", (req, res) => {
  res.send("IAM Service is running...");
});

// =========================================================
// SWAGGER
// =========================================================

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
        url: `http://localhost:${process.env.PORT || 3000}`,
      },
    ],
  },
  apis: ["./routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// =========================================================
// API ROUTES
// =========================================================
app.use((req, res, next) => {
  console.log("IAM:", req.method, req.originalUrl);
  next();
});
app.use("/api/auth", authRoutes);
app.use("/auth", authRoutes);
app.use("/api/teamsprofile", teamsProfileRoutes);
app.use("/api/mentorsprofile", mentorsProfileRoutes);

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

// =========================================================
// GLOBAL ERROR HANDLER
// =========================================================

app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// =========================================================
// START SERVER
// =========================================================

(async () => {
  try {
    await sequelize.authenticate();
    console.log("✓ Database connected");

    // Development only
    // await sequelize.sync({ alter: true });
    // console.log("✓ Models synced");

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`IAM Service running on port ${PORT}`);
    });

  } catch (err) {
    console.error("Unable to connect to the database:", err);
  }
})();