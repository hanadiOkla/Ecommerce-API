import express from "express";
import { protect } from "../middleware/auth.middleware.js";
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

router.get("/", protect, getCart); // GET    /carts                   -> Belhadj
router.post("/items", protect, addItemToCart); // POST   /carts/items             -> Belhadj
router.patch("/items", protect, updateCartItemQuantity); // PATCH  /carts/items             -> Belhadj
router.delete("/items/:productId", protect, removeCartItem); // DELETE /carts/items/:productId  -> Belhadj

// POST   /carts/coupon            -> Hazem
router.post("/coupon", protect, applyCoupon);

// DELETE /carts/coupon            -> Hazem
router.delete("/coupon", protect, removeCoupon);

// DELETE /carts/clear             -> Hazem
router.delete("/clear", protect, clearCart);

export default router;