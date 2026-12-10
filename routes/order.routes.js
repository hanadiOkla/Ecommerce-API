import express from "express";
import { protect, adminOnly } from "../middleware/auth.middleware.js";
import { createOrder } from "../controllers/order.controller.js";
import { getMyOrders, getMyOrderById } from "../controllers/myOrders.controller.js";
import {
  cancelMyOrder,
  updateOrderStatusByAdmin,
} from "../controllers/orderStatus.controller.js";

const router = express.Router();

// Orders routes (week 4)
// Each owner adds his imports in his own block, and his routes under his name only.
// Order matters: "/my" and "/admin" routes stay above any route that starts with "/:id".
//
// ---------- Belhadj ----------
// POST   /orders                       -> Belhadj   (protect)
router.post("/", protect, createOrder);
//
// ---------- Mostafa ----------
// POST   /orders/webhook               -> Mostafa   (NO protect: Stripe calls it. Raw body is ready in index.js)
// GET    /orders/admin                 -> Mostafa   (protect, adminOnly)
// GET    /orders/admin/:id             -> Mostafa   (protect, adminOnly)
//
// ---------- Omneya ----------
// GET    /orders/my                    -> Omneya    (protect)
// GET    /orders/my/:id                -> Omneya    (protect)
// PATCH  /orders/my/:id/cancel         -> Omneya    (protect)
// PATCH  /orders/admin/:id/status      -> Omneya    (protect, adminOnly)
router.get("/my", protect, getMyOrders);
router.get("/my/:id", protect, getMyOrderById);
router.patch("/my/:id/cancel", protect, cancelMyOrder);
router.patch("/admin/:id/status", protect, adminOnly, updateOrderStatusByAdmin);
// ---------- Hazem (last, after the others are merged) ----------
// validate(...) on: POST /orders · GET /orders/admin · PATCH /orders/admin/:id/status

export default router;