import express from "express";
import { protect } from "../middleware/auth.middleware.js";
<<<<<<< HEAD
=======
import { validate } from "../middleware/validate.js";
import {
  addItemSchema,
  updateItemSchema,
  couponSchema,
} from "../validation/cart.validation.js";
>>>>>>> origin/develop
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

<<<<<<< HEAD
router.get("/", protect, getCart); // GET    /carts                   -> Belhadj
router.post("/items", protect, addItemToCart); // POST   /carts/items             -> Belhadj
router.patch("/items", protect, updateCartItemQuantity); // PATCH  /carts/items             -> Belhadj
router.delete("/items/:productId", protect, removeCartItem); // DELETE /carts/items/:productId  -> Belhadj

// POST   /carts/coupon            -> Hazem
router.post("/coupon", protect, applyCoupon);

// DELETE /carts/coupon            -> Hazem
router.delete("/coupon", protect, removeCoupon);

// DELETE /carts/clear             -> Hazem
=======
// Cart routes - all routes need protect
router.get("/", protect, getCart);
router.post("/items", protect, validate(addItemSchema), addItemToCart);
router.patch("/items", protect, validate(updateItemSchema), updateCartItemQuantity);
router.delete("/items/:productId", protect, removeCartItem);

// Coupons & clear cart
router.post("/coupon", protect, validate(couponSchema), applyCoupon);
router.delete("/coupon", protect, removeCoupon);
>>>>>>> origin/develop
router.delete("/clear", protect, clearCart);

export default router;