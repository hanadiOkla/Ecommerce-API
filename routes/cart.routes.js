import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { getCart,addItemToCart,updateCartItemQuantity,removeCartItem } from "../controllers/cart.controller.js";



const router = express.Router(); 

router.get("/", protect, getCart);// GET    /carts                   -> Belhadj

router.post("/items", protect, addItemToCart);// POST   /carts/items             -> Belhadj

router.patch("/items", protect, updateCartItemQuantity); // PATCH  /carts/items             -> Belhadj


router.delete("/items/:productId", protect, removeCartItem); // DELETE /carts/items/:productId  -> Belhadj

// Cart routes  - all routes need protect





// POST   /carts/coupon            -> Hazem
// DELETE /carts/coupon            -> Hazem
// DELETE /carts/clear 


export default router;