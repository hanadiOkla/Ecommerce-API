import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import {
  addItemSchema,
  updateItemSchema,
  couponSchema,
} from "../validation/cart.validation.js";
import {
  getCart,
  addItemToCart,
  updateCartItemQuantity,
  removeCartItem,
  applyCoupon,
  removeCoupon,
  clearCart,
} from "../controllers/cart.controller.js";

const router = express.Router();

// Cart routes - all routes need protect
router.get("/", protect, getCart);
router.post("/items", protect, validate(addItemSchema), addItemToCart);
router.patch("/items", protect, validate(updateItemSchema), updateCartItemQuantity);
router.delete("/items/:productId", protect, removeCartItem);

// Coupons & clear cart
router.post("/coupon", protect, validate(couponSchema), applyCoupon);
router.delete("/coupon", protect, removeCoupon);
router.delete("/clear", protect, clearCart);

export default router;
