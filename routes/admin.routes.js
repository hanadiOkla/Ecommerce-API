import express from "express";
import { protect, adminOnly } from "../middleware/auth.middleware.js";
import { getWishlistStats } from "../controllers/wishlistStats.controller.js";
import { getAdminCarts } from "../controllers/adminCarts.controller.js";

const router = express.Router();

// Admin routes (week 4) - every route here needs protect + adminOnly
// Each owner adds his imports in his own block, and his routes under his name only.
//
// ---------- Shimaa ----------
// GET    /admin/dashboard              -> Shimaa
// GET    /admin/wishlists              -> Shimaa
//
// ---------- Toqa ----------
// GET    /admin/wishlists/stats        -> Toqa
router.get("/wishlists/stats", protect, adminOnly, getWishlistStats);
//
// ---------- Belhadj ----------
// GET    /admin/carts                  -> Belhadj
router.get("/carts", protect, adminOnly, getAdminCarts);

export default router;