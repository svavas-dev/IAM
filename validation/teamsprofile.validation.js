const Joi = require("joi");

const TeamSignupSchema = Joi.object({
  // -------- Credentials --------
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  username: Joi.string().alphanum().min(3).max(30).required(),

  // -------- Profile (Flexible casing support) --------
  Firstname: Joi.string().trim().min(1).max(50).optional().allow(null, ""),
  firstname: Joi.string().trim().min(1).max(50).optional().allow(null, ""),
  lastname: Joi.string().trim().min(1).max(50).optional().allow(null, ""),
  Lastname: Joi.string().trim().min(1).max(50).optional().allow(null, ""),
  middlename: Joi.string().trim().max(50).allow(null, ""),

  addressline1: Joi.string().trim().max(100).allow(null, ""),
  addressline2: Joi.string().trim().max(100).allow(null, ""),

  district: Joi.string().trim().optional().allow(null, ""),
  city: Joi.string().trim().optional().allow(null, ""),
  state: Joi.string().trim().optional().allow(null, ""),
  country: Joi.string().trim().optional().allow(null, ""),

  pincode: Joi.string()
    .pattern(/^[0-9]{5,6}$/)
    .optional().allow(null, ""),

  gender: Joi.string().valid("MALE", "FEMALE", "OTHER", "male", "female", "other").optional().allow(null, ""),

  collegeid: Joi.string().trim().optional().allow(null, ""),
  institute: Joi.string().trim().optional().allow(null, ""),
  school: Joi.string().trim().optional().allow(null, ""),
  course: Joi.string().trim().optional().allow(null, ""),
  branch: Joi.string().trim().optional().allow(null, ""),

  yearofpassing: Joi.number()
    .integer()
    .min(1900)
    .max(2100)
    .optional().allow(null, ""),
}).unknown(true);

module.exports = TeamSignupSchema;
