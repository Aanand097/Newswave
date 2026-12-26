import type { CookieOptions, Request, Response } from "express";
import { env } from "../config/env";
import { AUTH_COOKIE_NAME } from "../middleware/auth.middleware";
import { getCurrentUser, loginUser, registerUser } from "../services/auth.service";
import { asyncHandler } from "../utils/asyncHandler";
import { loginSchema, registerSchema } from "../validators/auth.validator";

function buildAuthCookieOptions(rememberMe = false): CookieOptions {
  const oneDayMs = 24 * 60 * 60 * 1000;
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: rememberMe ? 30 * oneDayMs : 7 * oneDayMs,
  };
}

export const registerHandler = asyncHandler(async (req: Request, res: Response) => {
  const input = registerSchema.parse(req.body);
  const { user, token } = await registerUser(input);

  res.cookie(AUTH_COOKIE_NAME, token, buildAuthCookieOptions(false));
  res.status(201).json({
    success: true,
    data: user,
  });
});

export const loginHandler = asyncHandler(async (req: Request, res: Response) => {
  const input = loginSchema.parse(req.body);
  const { user, token, rememberMe } = await loginUser(input);

  res.cookie(AUTH_COOKIE_NAME, token, buildAuthCookieOptions(rememberMe));
  res.json({
    success: true,
    data: user,
  });
});

export const logoutHandler = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
  });
  res.json({
    success: true,
    data: { message: "Logged out successfully" },
  });
});

export const meHandler = asyncHandler(async (req: Request, res: Response) => {
  const user = await getCurrentUser(req.user!.id);
  res.json({
    success: true,
    data: user,
  });
});
