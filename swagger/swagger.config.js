const swaggerJsDoc = require("swagger-jsdoc");
const path = require("path");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "IAM Service API",
      version: "1.0.0",
      description: "Authentication and User Management Service for PMS",
    },
    servers: [
      {
        url: "http://localhost:5001", // IAM runs here
        description: "Local Server"
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },

  // Paths of your annotated files
  apis: [path.join(__dirname, "../routes/auth.routes.js")],
};

const swaggerSpec = swaggerJsDoc(options);
module.exports = swaggerSpec;
