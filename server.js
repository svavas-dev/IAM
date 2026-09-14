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
const syncProfilesSchema = require("./config/syncProfilesSchema");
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
  "http://localhost:5174",
  "http://localhost:5175",
  "https://sthitih.com",
  "https://events.sthitih.com",
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);

      if (
        allowedOrigins.includes(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
      ) {
        return callback(null, true);
      }

      try {
        const url = new URL(origin);
        if (
          url.hostname === "sthitih.com" ||
          url.hostname.endsWith(".sthitih.com") ||
          url.hostname.endsWith(".pages.dev")
        ) {
          return callback(null, true);
        }
      } catch (e) {
        // Invalid URL format
      }

      callback(null, false);
    },
    credentials: true,
  })
);

app.use(express.json());

app.use(express.urlencoded({ extended: false }));

app.set("trust proxy", 1);

app.use(
  morgan(process.env.NODE_ENV === "production" ? "combined" : "dev", {
    skip: (req, res) => process.env.NODE_ENV === "production" && res.statusCode < 400,
    stream: {
      write: (message) => {
        if (process.env.NODE_ENV === "production") {
          console.error(message.trim());
        } else {
          console.log(message.trim());
        }
      },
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
if (process.env.NODE_ENV !== 'production') {
  app.use((req, res, next) => {
    console.log("IAM:", req.method, req.originalUrl);
    next();
  });
}
app.use("/api/auth", authRoutes);
app.use("/auth", authRoutes);
app.use("/api/teamsprofile", teamsProfileRoutes);
app.use("/api/mentorsprofile", mentorsProfileRoutes);
app.use("/api/mentor", mentorsProfileRoutes);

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

    // Automatically ensure profile columns exist
    await syncProfilesSchema(sequelize);

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`IAM Service running on port ${PORT}`);
      if (process.env.NODE_ENV === 'production') {
        console.log = () => {};
        console.info = () => {};
        console.debug = () => {};
        console.trace = () => {};
      }
    });

  } catch (err) {
    console.error("Unable to connect to the database:", err);
  }
})();