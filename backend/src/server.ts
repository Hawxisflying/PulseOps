import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createServer } from "node:http";

import connectDB from "./config/db";
import authRoutes from "./routes/authRoutes";
import endpointRoutes from "./routes/endpointRoutes";
import analyticsRoutes from "./routes/analyticsRoutes";

import { initializeSocket } from "./config/socket";
import { startMonitorScheduler } from "./queues/monitorQueue";
import { startMonitorWorker } from "./workers/monitorWorker";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

dotenv.config();

const app = express();
const server = createServer(app);

const PORT = Number(process.env.PORT) || 5000;

app.disable("x-powered-by");

app.use(helmet());

app.use(cors({
  origin: process.env.FRONTEND_URL ||
    "http://localhost:5173",
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "100kb" }));

app.use("/api", rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
}));

app.use("/api/auth", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts."
  }
}));

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "PulseOps API is running",
    timestamp: new Date()
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/endpoints", endpointRoutes);
app.use("/api/analytics", analyticsRoutes);

const startServer = async () => {
  await connectDB();

  initializeSocket(server);
  startMonitorWorker();
  startMonitorScheduler();

  server.listen(PORT, () => {
    console.log(
      `PulseOps server running on http://localhost:${PORT}`
    );
  });
};

startServer().catch(error => {
  console.error("Server startup failed:", error);
  process.exit(1);
});