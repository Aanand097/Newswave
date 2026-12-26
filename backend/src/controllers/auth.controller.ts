import type { CookieOptions, Request, Response } from "express";
import { env } from "../config/env";
import { AUTH_COOKIE_NAME } from "../middleware/auth.middleware";
import {
  getCurrentUser,
  loginUser,
  registerUser,
  requestPasswordReset,
  resendVerificationEmail,
  resetPasswordWithToken,
  verifyEmailToken,
} from "../services/auth.service";
import { asyncHandler } from "../utils/asyncHandler";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "../validators/auth.validator";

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
  const { user, requiresVerification } = await registerUser(input);

  res.status(201).json({
    success: true,
    data: {
      user,
      requiresVerification,
      message: "We've sent a verification link to your email address.",
    },
  });
});

export const verifyEmailHandler = asyncHandler(async (req: Request, res: Response) => {
  const { token } = verifyEmailSchema.parse(req.body);
  await verifyEmailToken(token);
  res.json({
    success: true,
    data: { message: "Email Verified Successfully" },
  });
});

export const resendVerificationHandler = asyncHandler(async (req: Request, res: Response) => {
  const { email } = resendVerificationSchema.parse(req.body);
  await resendVerificationEmail(email);
  res.json({
    success: true,
    data: {
      message: "If an unverified account exists for this email, a verification link has been sent.",
    },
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

export const forgotPasswordHandler = asyncHandler(async (req: Request, res: Response) => {
  const { email } = forgotPasswordSchema.parse(req.body);
  await requestPasswordReset(email);
  res.json({
    success: true,
    data: {
      message:
        "If an account with that email address exists, a password reset link has been sent.",
    },
  });
});

export const resetPasswordHandler = asyncHandler(async (req: Request, res: Response) => {
  const input = resetPasswordSchema.parse(req.body);
  await resetPasswordWithToken(input);
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
  });
  res.json({
    success: true,
    data: { message: "Your password has been reset successfully." },
  });
});
