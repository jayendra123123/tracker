import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { createServer } from "http";

import { connectDB } from "./config/db";
import { setupSocket } from "./sockets";
import { requireAuth } from "./middleware/auth";
import { errorHandler } from "./middleware/errorHandler";
import { getJwtSecret } from "./utils/jwt";

import equipmentRoutes from "./routes/equipment.routes";
import authRoutes from "./routes/auth.routes";

dotenv.config();

const app = express();
const server = createServer(app);
const io = setupSocket(server);

const PORT = Number(process.env.PORT || 5000);

const origins = (
  process.env.APP_ORIGINS || "http://localhost:5173"
).split(",").map((origin) => origin.trim());

app.set("io", io);

app.use(cors({
  origin: origins,
  credentials: true
}));

app.use(express.json({ limit: "16kb" }));
app.use(cookieParser());

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    origin &&
    !origins.includes(origin)
  ) {
    res.status(403).json({
      message: "Origin not allowed"
    });
    return;
  }

  next();
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);

app.use(
  "/api/equipment",
  requireAuth,
  equipmentRoutes
);

app.use(errorHandler);

async function startServer() {
  try {
    getJwtSecret();
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

startServer();