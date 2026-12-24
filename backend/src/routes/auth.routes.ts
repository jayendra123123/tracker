import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  login,
  logout,
  getCurrentUser
} from "../controllers/auth.controller";

import { requireAuth } from "../middleware/auth";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: {
    message: "Too many login attempts. Try again later."
  }
});

router.post("/login", loginLimiter, login);
router.post("/logout", logout);
router.get("/me", requireAuth, getCurrentUser);

export default router;