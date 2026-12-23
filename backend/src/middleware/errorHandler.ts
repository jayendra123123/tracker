import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    res.status(400).json({ message: error.message });
    return;
  }

  if (error instanceof SyntaxError) {
    res.status(400).json({ message: "Invalid JSON" });
    return;
  }

  console.error(error.message);

  res.status(500).json({
    message: "Something went wrong"
  });
}