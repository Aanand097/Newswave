import path from "path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { prisma } from "./config/prisma";
import { AppError, errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { requestLogger } from "./middleware/requestLogger";
import adminRoutes from "./routes/admin.routes";
import authRoutes from "./routes/auth.routes";
import categoryRoutes from "./routes/category.routes";
import communityPulseRoutes from "./routes/communityPulse.routes";
import locationRoutes from "./routes/location.routes";
import newsRoutes from "./routes/news.routes";
import userRoutes from "./routes/user.routes";
import verificationRoutes from "./routes/verification.routes";

const app = express();

const devOrigins =
  env.NODE_ENV !== "production"
    ? ["http://localhost:5173", "http://127.0.0.1:5173", "http://192.168.0.3:5173"]
    : [];

const allowedOrigins = new Set<string>([
  ...devOrigins,
  ...(env.FRONTEND_URL ? [env.FRONTEND_URL] : []),
  ...(env.CORS_ORIGINS
    ? env.CORS_ORIGINS.split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    : []),
]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      callback(new AppError("CORS origin not allowed", 403, "CORS_NOT_ALLOWED"));
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(requestLogger);

app.get("/health", async (_req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    next(error);
  }
});

app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/verifications", verificationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/community-pulse", communityPulseRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(env.PORT, "0.0.0.0", () => {
  console.log(`NewsWave backend listening on port ${env.PORT}`);
});

async function shutdown(signal: string) {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
