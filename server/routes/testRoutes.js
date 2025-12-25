import express from "express";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/private", protect, (req, res) => {
  res.json({
    message: "You are inside private route ✅",
    user: req.user,
  });
});

export default router;
