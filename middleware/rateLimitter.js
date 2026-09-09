const rateLimit = require("express-rate-limit");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 20, // 20 requests per 15 min for login routes
  message: {
    success: false,
    message: "Too many authentication requests, please try again after 15 minutes."
  }
});

// Strict email dispatch limiter to prevent SMTP spam and exploitation
const mailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // max 5 emails dispatched per 15 minutes per email/IP
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email = (req.body?.email || req.body?.loginId || '').toLowerCase().trim();
    if (email) return `mail_target:${email}`;
    const cfIp = req.headers['cf-connecting-ip'];
    return (Array.isArray(cfIp) ? cfIp[0] : cfIp) || req.ip || 'unknown_ip';
  },
  message: {
    success: false,
    message: "Too many email requests sent to this address. To protect email services against abuse, please wait 15 minutes before requesting more emails."
  }
});

module.exports = authLimiter;
module.exports.authLimiter = authLimiter;
module.exports.mailLimiter = mailLimiter;
