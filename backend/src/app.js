import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

import authRoutes from "./routes/authRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import goalRoutes from "./routes/goalRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

// Trust exactly 1 reverse proxy hop (Render/Railway TLS load balancer)
// so express-rate-limit reads the real client IP without trusting spoofed headers.
app.set("trust proxy", 1);

// Security HTTP headers
app.use(helmet());

// Allow requests from the React frontend origin (strip trailing slashes safely)
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin.replace(/\/+$/, ""))) {
        return callback(null, true);
      }
      const err = new Error("Blocked by CORS policy.");
      err.statusCode = 403;
      return callback(err);
    },
    credentials: true,
  })
);

// Parse JSON request bodies (capped to prevent huge payloads)
app.use(express.json({ limit: "100kb" }));

// Separate rate limiters so heavy AI chat usage doesn't block login/signup
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many authentication requests. Please wait a few minutes." },
});

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many AI requests. Please wait a few minutes." },
});

// Public health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "SpendWise AI Backend",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// Mount API routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/ai", aiLimiter, aiRoutes);

// 404 & centralized error handling
app.use(notFound);
app.use(errorHandler);

export default app;
