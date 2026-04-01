// Load the single root-level .env file.
// Works for both `tsx watch src/index.ts` (CWD = apps/server) and
// `node dist/index.js` (CWD = apps/server).
// The root .env sits two directories above apps/server.
import { config as loadEnv } from "dotenv";
import { resolve } from "path";

loadEnv({ path: resolve(process.cwd(), "../../.env") });

import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";

import { roomRouter } from "./routes/rooms";
import { sessionRouter } from "./routes/sessions";
import { moderationRouter } from "./routes/moderation";
import { analyticsRouter } from "./routes/analytics";
import { livekitRouter } from "./routes/livekit";
import { userRouter } from "./routes/users";
import { mediaRouter } from "./routes/media";
import { registerSocketHandlers } from "./socket/handlers";
import { errorHandler } from "./middleware/error-handler";

const app = express();
const httpServer = createServer(app);

// ─── SOCKET.IO ───────────────────────────────────────────────────────────────

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ["websocket", "polling"],
});

// ─── MIDDLEWARE ──────────────────────────────────────────────────────────────

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
  })
);

app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// Global rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, slow down." },
});
app.use(limiter);

// ─── ROUTES ──────────────────────────────────────────────────────────────────

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/rooms", roomRouter);
app.use("/api/sessions", sessionRouter);
app.use("/api/moderation", moderationRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/livekit", livekitRouter);
app.use("/api/users", userRouter);
app.use("/api/media", mediaRouter);

// ─── SOCKET HANDLERS ─────────────────────────────────────────────────────────

registerSocketHandlers(io);

// ─── ERROR HANDLER ───────────────────────────────────────────────────────────

app.use(errorHandler);

// ─── START ───────────────────────────────────────────────────────────────────

const PORT = parseInt(process.env.PORT || "4000", 10);

httpServer.listen(PORT, () => {
  console.log(`[VibeVerse Server] Running on port ${PORT}`);
  console.log(`[VibeVerse Server] Environment: ${process.env.NODE_ENV || "development"}`);
});

// Graceful error handler — prevents unhandled 'error' event crash
httpServer.on("error", (err: NodeJS.ErrnoException) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `[VibeVerse Server] Port ${PORT} is already in use.\n` +
      `  Run this to free it:  npx kill-port ${PORT}\n` +
      `  Or set a different PORT in your .env`
    );
    process.exit(1);
  } else {
    console.error("[VibeVerse Server] Fatal server error:", err);
    process.exit(1);
  }
});

export { io };
