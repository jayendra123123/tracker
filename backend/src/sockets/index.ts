import { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { verifyToken } from "../utils/jwt";

export function setupSocket(server: HttpServer) {
  const origins = (
    process.env.APP_ORIGINS || "http://localhost:5173"
  ).split(",").map((origin) => origin.trim());

  const io = new Server(server, {
    cors: {
      origin: origins,
      credentials: true
    },

    allowRequest: (req, callback) => {
      const origin = req.headers.origin;

      callback(
        null,
        !origin || origins.includes(origin)
      );
    }
  });

  io.use((socket, next) => {
    try {
      const cookie = socket.handshake.headers.cookie || "";

      const token = cookie
        .split(";")
        .map((value) => value.trim())
        .find((value) => value.startsWith("token="))
        ?.slice(6);

      if (!token) {
        next(new Error("Authentication required"));
        return;
      }

      socket.data.session = verifyToken(token);

      next();
    } catch {
      next(new Error("Invalid or expired session"));
    }
  });

  io.on("connection", (socket) => {
    const session = socket.data.session;

    socket.join(`session:${session.sessionId}`);

    const timer = setTimeout(() => {
      socket.disconnect(true);
    }, Math.max(0, session.expiresAt - Date.now()));

    console.log("Client connected:", socket.id);

    socket.on("disconnect", () => {
      clearTimeout(timer);
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
}