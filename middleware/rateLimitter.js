const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 20, // 20 requests per 15 min for login routes
  message: "Too many requests, please try again later."
});

module.exports = authLimiter;
