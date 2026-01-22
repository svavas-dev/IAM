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

  addressline1: Joi.string().trim().max(100).allow(null, ""),
  addressline2: Joi.string().trim().max(100).allow(null, ""),

  district: Joi.string().trim().required(),
  city: Joi.string().trim().required(),
  state: Joi.string().trim().required(),
  country: Joi.string().trim().required(),

  pincode: Joi.string()
    .pattern(/^[0-9]{5,6}$/)
    .required(),

  gender: Joi.string().valid("MALE", "FEMALE", "OTHER").required(),

  collegeid: Joi.string().trim().required(),
  institute: Joi.string().trim().required(),
  school: Joi.string().trim().required(),
  course: Joi.string().trim().required(),
  branch: Joi.string().trim().required(),

  yearofpassing: Joi.number()
    .integer()
    .min(1900)
    .max(2100)
    .required(),
});

module.exports = TeamSignupSchema;
