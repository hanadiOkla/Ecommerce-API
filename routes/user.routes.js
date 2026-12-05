import express from "express";
import {addUser,getAllUsers,getUserById,deleteUser,} from "../controllers/user.controller.js";
import {protect,adminOnly,} from "../middleware/auth.middleware.js";

const router = express.Router();

// Admin Users Routes
router.post("/add", protect, adminOnly, addUser);
router.get("/all", protect, adminOnly, getAllUsers);
router.get("/:id", protect, adminOnly, getUserById);
router.delete("/:id", protect, adminOnly, deleteUser);

export default router;