import express from "express";
import { protect } from "../middleware/auth.middleware.js";

import {
  getMyWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
} from "../controllers/wishlist.controller.js";

const router = express.Router();

// All routes need protect

router.get("/my", protect, getMyWishlist);

router.post("/add/:productId", protect, addToWishlist);

router.delete("/remove/:productId", protect, removeFromWishlist);

router.delete("/clear", protect, clearWishlist);

export default router;