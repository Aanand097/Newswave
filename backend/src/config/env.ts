import path from "path";
import dotenv from "dotenv";
import { z } from "zod";

// Load backend/.env if present, then root .env (without overriding explicit shell env vars)
dotenv.config({ path: path.resolve(process.cwd(), ".env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  JWT_SECRET: z
    .string()
    .min(16, "JWT_SECRET must be at least 16 characters")
    .default("newswave_dev_jwt_secret_change_in_production"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  FRONTEND_URL: z.string().url().optional(),
  CORS_ORIGINS: z.string().optional(),
  AI_SERVICE_URL: z.string().url().optional(),
  SMTP_HOST: z.string().trim().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
  SMTP_USER: z.string().trim().optional(),
  SMTP_PASS: z
    .string()
    .optional()
    .transform((v) => (v ? v.replace(/\s+/g, "") : undefined)),
  EMAIL_FROM: z.string().trim().optional(),
  EMAIL_REPLY_TO: z.string().trim().optional(),
  SMTP_FROM: z.string().default("NewsWave <no-reply@newswave.local>"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
