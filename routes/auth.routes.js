import express from "express";
import {
  sendRegisterOtp,
  verifyRegisterOtp,
  login,
  logout,
  forgotPasswordSendOtp,
  resetPasswordVerifyOtp,
  me,
} from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import {
  registerSchema,
  verifyOtpSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validation/auth.validation.js";

const router = express.Router();

// Register
router.post("/register/send-otp", validate(registerSchema), sendRegisterOtp);
router.post("/verify-otp", validate(verifyOtpSchema), verifyRegisterOtp);

// Login / Logout
router.post("/login", validate(loginSchema), login);
router.post("/logout", protect, logout);

// Forgot / Reset password
router.post("/forgotpassword/send-otp", validate(forgotPasswordSchema), forgotPasswordSendOtp);
router.post("/forgotpassword/verify-otp", validate(resetPasswordSchema), resetPasswordVerifyOtp);

// Profile
router.get("/me", protect, me);

export default router;