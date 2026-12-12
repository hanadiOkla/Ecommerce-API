import express from "express";
import {
  addUser,
  getAllUsers,
  getUserById,
  deleteUser,
  updateUser,
  changePassword,
} from "../controllers/user.controller.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";

const router = express.Router();

// Static routes first (before /:id)
router.post("/add", protect, adminOnly, addUser);
router.get("/all", protect, adminOnly, getAllUsers);
router.patch("/change-password", protect, changePassword);

// Routes with :id
router.get("/:id", protect, adminOnly, getUserById);
router.patch("/:id", protect, updateUser);
router.delete("/:id", protect, adminOnly, deleteUser);

export default router;