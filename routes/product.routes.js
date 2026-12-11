import express from "express";
import {
  searchProducts,
  getAllProducts,
  getProductById,
  deleteProduct,
  createProduct,
  updateProduct,
} from "../controllers/product.controller.js";
import {
  getProductReviews,
  createProductReview,
  deleteProductReview,
} from "../controllers/review.controller.js";
import { protect, adminOnly } from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.js";
import { validate } from "../middleware/validate.js";

import {
  createProductSchema,
  updateProductSchema,
  reviewSchema,
} from "../validation/product.validation.js";
const router = express.Router();

// Products & Reviews routes
// Order matters: static routes first, "/:id" last.
//
// GET    /products/search            -> Mostafa
router.get("/search", searchProducts); // Public

// POST   /products                   -> Toqa
// PUT    /products/update/:id        -> Toqa
router.post("/", protect, adminOnly, upload.array("images", 5), validate(createProductSchema), createProduct);

router.put("/update/:id", protect, adminOnly, upload.array("images", 5), validate(updateProductSchema), updateProduct);
// GET    /products                   -> Ziyad
// POST   /products/:id/reviews       -> Omneya
// GET    /products/:id/reviews       -> Omneya
// DELETE /products/:id/reviews/:rid  -> Omneya
// GET    /products/:id               -> Ziyad
// DELETE /products/:id               -> Ziyad
router.get("/", getAllProducts); // Public

// "/:id" routes must stay last
router.get("/:id", getProductById); // Public
router.delete("/:id", protect, adminOnly, deleteProduct); // Admin

router.get("/:id/reviews", getProductReviews);
router.post("/:id/reviews", protect, validate(reviewSchema), createProductReview);
router.delete("/:id/reviews/:rid", protect, deleteProductReview);

export default router;