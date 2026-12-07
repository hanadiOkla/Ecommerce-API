import express from "express";

const router = express.Router(); 

// Cart routes  - all routes need protect
//
// GET    /carts                   -> Belhadj
// POST   /carts/items             -> Belhadj
// PATCH  /carts/items             -> Belhadj
// DELETE /carts/items/:productId  -> Belhadj
// POST   /carts/coupon            -> Hazem
// DELETE /carts/coupon            -> Hazem
// DELETE /carts/clear 


export default router;