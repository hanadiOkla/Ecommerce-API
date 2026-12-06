import express from "express";
import {
  sendRegisterOtp,
  verifyRegisterOtp,
  login,
  logout,
  forgotPasswordSendOtp,
  me
} from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register/send-otp", sendRegisterOtp);

router.post("/register/verify-otp", verifyRegisterOtp);

router.post("/login", login);

router.post("/logout", logout);

router.post("/forgotpassword/send-otp", forgotPasswordSendOtp);

router.get("/me", protect, me);
export default router;
