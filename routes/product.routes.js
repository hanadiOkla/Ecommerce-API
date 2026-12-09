import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { searchProducts } from "../controllers/product.controller.js";
import {
  getProductReviews,
  createProductReview,
  deleteProductReview,
} from "../controllers/review.controller.js";

const router = express.Router();

// Products & Reviews routes
// Order matters: static routes first, "/:id" last.
//
// GET    /products/search            -> Mostafa
router.get("/search", searchProducts); // Public

// POST   /products                   -> Toqa
// PUT    /products/update/:id        -> Toqa
// GET    /products                   -> Ziyad
// POST   /products/:id/reviews       -> Omneya
// GET    /products/:id/reviews       -> Omneya
// DELETE /products/:id/reviews/:rid  -> Omneya
// GET    /products/:id               -> Ziyad
// DELETE /products/:id               -> Ziyad

router.get("/:id/reviews", getProductReviews);
router.post("/:id/reviews", protect, createProductReview);
router.delete("/:id/reviews/:rid", protect, deleteProductReview);

export default router;