import Joi from "joi";

const emailField = Joi.string().trim().email().required().messages({
  "string.empty": "Email is required",
  "string.email": "Please provide a valid email address",
  "any.required": "Email is required",
});

const passwordField = Joi.string().min(6).required().messages({
  "string.empty": "Password is required",
  "string.min": "Password must be at least 6 characters",
  "any.required": "Password is required",
});

const otpField = Joi.alternatives()
  .try(
    Joi.string().trim().pattern(/^\d{6}$/),
    Joi.number().integer().min(100000).max(999999)
  )
  .required()
  .messages({
    "alternatives.match": "OTP must be a 6-digit number",
    "any.required": "OTP is required",
  });

export const registerSchema = Joi.object({
  username: Joi.string().trim().min(2).max(50).required().messages({
    "string.empty": "Username is required",
    "string.min": "Username must be at least 2 characters",
    "any.required": "Username is required",
  }),
  email: emailField,
  password: passwordField,
  phone: Joi.string().trim().min(6).max(20).messages({
    "string.empty": "Phone is required",
  }),
});

export const verifyOtpSchema = Joi.object({
  email: emailField,
  otp: otpField,
});

export const loginSchema = Joi.object({
  email: emailField,
  password: Joi.string().required().messages({
    "string.empty": "Password is required",
    "any.required": "Password is required",
  }),
});

export const forgotPasswordSchema = Joi.object({
  email: emailField,
});

export const resetPasswordSchema = Joi.object({
  email: emailField,
  otp: otpField,
  newPassword: passwordField,
});

export const updateProfileSchema = Joi.object({
  username: Joi.string().trim().min(2).max(50),
  phone: Joi.string().trim().min(6).max(20),
  avatar: Joi.string().trim(),
  addresses: Joi.array().items(Joi.any()),
}).min(1);

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    "string.empty": "Current password is required",
    "any.required": "Current password is required",
  }),
  newPassword: passwordField,
});