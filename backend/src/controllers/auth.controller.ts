import type {
  Request,
  Response,
  NextFunction
} from "express";

import bcrypt from "bcryptjs";
import User from "../models/user.model";
import {
  generateToken,
  verifyToken
} from "../utils/jwt";

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: "strict" as const,
    path: "/"
  };
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      Buffer.byteLength(password) > 72
    ) {
      res.status(400).json({
        message: "Valid email and password are required"
      });
      return;
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select("+passwordHash");

    if (
      !user ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      res.status(401).json({
        message: "Invalid email or password"
      });
      return;
    }

    const token = generateToken(user._id.toString());

    res.cookie("token", token, {
      ...cookieOptions(),
      maxAge: 2 * 60 * 60 * 1000
    });

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function getCurrentUser(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const user = await User.findById(
      res.locals.session.userId
    );

    if (!user) {
      res.status(401).json({
        message: "User not found"
      });
      return;
    }

    res.setHeader("Cache-Control", "no-store");

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    next(error);
  }
}

export function logout(req: Request, res: Response) {
  const token = req.cookies?.token;

  if (token) {
    try {
      const session = verifyToken(token);

      req.app.get("io")
        .in(`session:${session.sessionId}`)
        .disconnectSockets(true);
    } catch {
      // The session may already have expired.
    }
  }

  res.clearCookie("token", cookieOptions());

  res.status(204).send();
}