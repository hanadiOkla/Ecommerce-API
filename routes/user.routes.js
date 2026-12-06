import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  updateUser,
  changePassword,
} from "../controllers/user.controller.js";

const router = express.Router();

// Change Password
router.patch("/change-password", protect, changePassword);

// Update User Profile
router.patch("/:id", protect, updateUser);

export default router;