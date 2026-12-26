import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { AppError } from "./errorHandler";

export const AUTH_COOKIE_NAME = "newswave_token";

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
    if (!token) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    let decoded: jwt.JwtPayload;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
    } catch {
      throw new AppError("Invalid or expired session", 401, "UNAUTHORIZED");
    }

    if (!decoded.sub) {
      throw new AppError("Invalid session token", 401, "UNAUTHORIZED");
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: { id: true, email: true, role: true, tokenVersion: true },
    });

    if (!user) {
      throw new AppError("Account no longer exists", 401, "UNAUTHORIZED");
    }

    if (typeof decoded.tokenVersion === "number" && user.tokenVersion !== decoded.tokenVersion) {
      throw new AppError("Session expired. Please sign in again.", 401, "SESSION_INVALIDATED");
    }

    req.user = { id: user.id, email: user.email, role: user.role };
    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(allowedRoles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError("Authentication required", 401, "UNAUTHORIZED"));
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError("You do not have permission to perform this action", 403, "FORBIDDEN"));
      return;
    }
    next();
  };
}
