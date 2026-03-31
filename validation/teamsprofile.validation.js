const Joi = require("joi");

const TeamSignupSchema = Joi.object({
  // -------- Credentials --------
  email: Joi.string().email().required(),
  
  password: Joi.string().min(8).required(),
username: Joi.string().alphanum().min(3).max(30).required(),
  // -------- Profile --------
  Firstname: Joi.string().trim().min(2).max(50).required(),
  middlename: Joi.string().trim().max(50).allow(null, ""),
  lastname: Joi.string().trim().min(2).max(50).required(),
//added lastname validation
  addressline1: Joi.string().trim().max(100).allow(null, ""),
  addressline2: Joi.string().trim().max(100).allow(null, ""),

  district: Joi.string().trim().optional(),
  city: Joi.string().trim().optional(),
  state: Joi.string().trim().optional(),
  country: Joi.string().trim().optional(),

  pincode: Joi.string()
    .pattern(/^[0-9]{5,6}$/)
    .optional(),

  gender: Joi.string().valid("MALE", "FEMALE", "OTHER").optional(),

  collegeid: Joi.string().trim().optional(),
  institute: Joi.string().trim().optional(),
  school: Joi.string().trim().optional(),
  course: Joi.string().trim().optional(),
  branch: Joi.string().trim().optional(),

  yearofpassing: Joi.number()
    .integer()
    .min(1900)
    .max(2100)
    .optional(),
});

module.exports = TeamSignupSchema;
