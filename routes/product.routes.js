import express from "express";
import { searchProducts } from "../controllers/product.controller.js";

const router = express.Router();

router.get("/search", searchProducts); // Public

export default router;