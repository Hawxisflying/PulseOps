import { Server as HTTPServer } from "node:http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let io: Server | undefined;

export const initializeSocket = (
  server: HTTPServer
) => {
  io = new Server(server, {
    cors: {
      origin:
        process.env.FRONTEND_URL ||
        "http://localhost:5173",
      methods: ["GET", "POST"]
    }
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      const secret = process.env.JWT_SECRET;

      if (!token || !secret) {
        return next(new Error("Unauthorized"));
      }

      const decoded = jwt.verify(token, secret, {
        algorithms: ["HS256"]
      });

      if (
        typeof decoded === "string" ||
        typeof decoded.userId !== "string"
      ) {
        return next(new Error("Invalid token"));
      }

      socket.data.userId = decoded.userId;

      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", socket => {
    socket.join(`user:${socket.data.userId}`);

    console.log("Socket connected:", socket.id);

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.id);
    });
  });

  console.log("Socket.IO initialized");

  return io;
};

export const emitMonitorUpdate = (
  userId: string,
  data: unknown
) => {
  io?.to(`user:${userId}`).emit(
    "monitor:update",
    data
  );
};

export const emitIncidentNotification = (
  userId: string,
  data: {
    endpointId: string;
    name: string;
    status: "open" | "resolved";
    message: string;
  }
) => {
  io?.to(`user:${userId}`).emit(
    "incident:notification",
    data
  );
};