import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { connectDB } from "../config/db";
import User from "../models/user.model";

dotenv.config();

async function seed() {
  try {
    const name = process.env.DEMO_NAME || "Demo Operator";
    const email = process.env.DEMO_EMAIL?.trim().toLowerCase();
    const password = process.env.DEMO_PASSWORD;

    if (
      !email ||
      !password ||
      password.length < 8 ||
      Buffer.byteLength(password) > 72
    ) {
      throw new Error("Invalid demo credentials");
    }

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("Demo user already exists");
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await User.create({
      name,
      email,
      passwordHash
    });

    console.log("Demo user created:", email);
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();