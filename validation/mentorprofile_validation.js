const Joi = require("joi");

const mentorProfileSchema = Joi.object({
    userId: Joi.string().uuid().required(),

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

    organization: Joi.string().trim().required(),
    designation: Joi.string().trim().required(),

    entrpreneurhsip_exp: Joi.string()
        .valid("Self-Startup", "Other-Startup")
        .required(),

    area_of_expertise: Joi.string().trim().required(),

    yearsofexperience: Joi.number().integer().min(0).max(60).required()
});

// Export validator function
function validateMentorProfile(data) {
    return mentorProfileSchema.validate(data, { abortEarly: false });
}

module.exports = validateMentorProfile;
