import type {
  Request,
  Response,
  NextFunction
} from "express";

import { verifyToken } from "../utils/jwt";

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const token = req.cookies?.token;

    if (!token) {
      res.status(401).json({
        message: "Login required"
      });
      return;
    }

    res.locals.session = verifyToken(token);

    next();
  } catch {
    res.status(401).json({
      message: "Invalid or expired session"
    });
  }
}