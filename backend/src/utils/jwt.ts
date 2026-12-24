import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters");
  }

  return secret;
}

export function generateToken(userId: string) {
  return jwt.sign({}, getJwtSecret(), {
    subject: userId,
    jwtid: randomUUID(),
    algorithm: "HS256",
    expiresIn: "2h"
  });
}

export function verifyToken(token: string) {
  const payload = jwt.verify(token, getJwtSecret(), {
    algorithms: ["HS256"]
  });

  if (
    typeof payload === "string" ||
    !payload.sub ||
    !payload.jti ||
    !payload.exp
  ) {
    throw new Error("Invalid token");
  }

  return {
    userId: payload.sub,
    sessionId: payload.jti,
    expiresAt: payload.exp * 1000
  };
}