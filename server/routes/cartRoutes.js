import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { addToCart, getMyCart, removeFromCart, updateCartItem } from "../controllers/cartController.js";

const router = express.Router();

router.get("/", protect, getMyCart);
router.post("/add", protect, addToCart);
router.patch("/update", protect, updateCartItem);
router.delete("/remove/:productId", protect, removeFromCart);

export default router;