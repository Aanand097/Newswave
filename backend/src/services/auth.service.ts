import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserRole } from "@prisma/client";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { AppError } from "../middleware/errorHandler";
import {
  assertEmailConfigured,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "./email.service";
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from "../validators/auth.validator";

const BCRYPT_ROUNDS = 12;

export const safeUserSelect = {
  id: true,
  name: true,
  username: true,
  email: true,
  role: true,
  avatarUrl: true,
  coverImageUrl: true,
  bio: true,
  locationId: true,
  emailVerified: true,
  emailVerifiedAt: true,
  isVerified: true,
  verifiedAt: true,
  createdAt: true,
  updatedAt: true,
  location: {
    select: {
      id: true,
      name: true,
      nameNe: true,
      slug: true,
      level: true,
      province: true,
      district: true,
      municipality: true,
      localArea: true,
    },
  },
  _count: {
    select: {
      articles: true,
      bookmarks: true,
      comments: true,
      likes: true,
    },
  },
} as const;

async function generateUniqueUsername(name: string, email: string): Promise<string> {
  const baseSource = name || email.split("@")[0] || "reader";
  const base = baseSource
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 20) || "reader";

  let candidate = base;
  let counter = 1;
  while (await prisma.user.findUnique({ where: { username: candidate }, select: { id: true } })) {
    candidate = `${base}_${counter}`;
    counter += 1;
  }
  return candidate;
}

export function signAuthToken(userId: string, tokenVersion = 0, rememberMe = false): string {
  const expiresIn = rememberMe ? "30d" : "1d";
  return jwt.sign({ sub: userId, tokenVersion }, env.JWT_SECRET, { expiresIn });
}

export async function registerUser(input: RegisterInput) {
  assertEmailConfigured();

  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existing) {
    throw new AppError("An account with this email already exists", 409, "EMAIL_ALREADY_EXISTS");
  }

  if (input.locationId) {
    const locationExists = await prisma.location.findUnique({
      where: { id: input.locationId },
      select: { id: true },
    });
    if (!locationExists) {
      throw new AppError("Selected location was not found", 400, "INVALID_LOCATION");
    }
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const username = await generateUniqueUsername(input.name, input.email);
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const user = await prisma.user.create({
    data: {
      name: input.name,
      username,
      email: input.email,
      passwordHash,
      role: UserRole.USER, // Enforce default USER role on public registration
      emailVerified: false,
      locationId: input.locationId ?? null,
      verificationTokens: {
        create: {
          tokenHash,
          expiresAt,
        },
      },
    },
    select: safeUserSelect,
  });

  const frontendBase = (env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
  const verifyUrl = `${frontendBase}/verify-email?token=${rawToken}`;

  try {
    await sendVerificationEmail({
      to: user.email,
      recipientName: user.name,
      verifyUrl,
    });
  } catch (err) {
    // Roll back newly created user if verification email delivery fails
    await prisma.user.delete({ where: { id: user.id } }).catch(() => {});
    throw err;
  }

  return { user, requiresVerification: true };
}

export async function loginUser(input: LoginInput) {
  const userRecord = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      ...safeUserSelect,
      passwordHash: true,
      tokenVersion: true,
    },
  });

  if (!userRecord) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  const isMatch = await bcrypt.compare(input.password, userRecord.passwordHash);
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  if (!userRecord.emailVerified) {
    throw new AppError(
      "Please verify your email address before signing in.",
      403,
      "EMAIL_NOT_VERIFIED",
    );
  }

  const { passwordHash: _removed, tokenVersion, ...safeUser } = userRecord;
  const token = signAuthToken(safeUser.id, tokenVersion, input.rememberMe);
  return { user: safeUser, token, rememberMe: input.rememberMe };
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: safeUserSelect,
  });

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  return user;
}

export async function updateUserProfile(userId: string, input: UpdateProfileInput) {
  if (input.locationId) {
    const locationExists = await prisma.location.findUnique({
      where: { id: input.locationId },
      select: { id: true },
    });
    if (!locationExists) {
      throw new AppError("Selected location was not found", 400, "INVALID_LOCATION");
    }
  }

  return prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      bio: input.bio ?? null,
      locationId: input.locationId ?? null,
      avatarUrl: input.avatarUrl ?? null,
      coverImageUrl: input.coverImageUrl ?? null,
    },
    select: safeUserSelect,
  });
}

export async function changeUserPassword(userId: string, input: ChangePasswordInput) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, passwordHash: true },
  });

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  const isValid = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!isValid) {
    throw new AppError("Current password is incorrect", 400, "INVALID_CURRENT_PASSWORD");
  }

  const newHash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newHash },
  });
}

export async function getUserActivity(userId: string) {
  const [articles, bookmarks, comments, likes] = await Promise.all([
    prisma.newsArticle.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        location: { select: { id: true, name: true, province: true } },
        _count: { select: { likes: true, comments: true } },
      },
    }),
    prisma.bookmark.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        article: {
          include: {
            category: { select: { id: true, name: true, slug: true } },
            location: { select: { id: true, name: true, province: true } },
          },
        },
      },
    }),
    prisma.comment.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        article: { select: { id: true, headline: true, slug: true } },
      },
    }),
    prisma.like.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        article: { select: { id: true, headline: true, slug: true } },
      },
    }),
  ]);

  return { articles, bookmarks, comments, likes };
}

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function verifyEmailToken(rawToken: string): Promise<void> {
  const tokenHash = hashToken(rawToken);
  const record = await prisma.emailVerificationToken.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, expiresAt: true, usedAt: true },
  });

  if (!record || record.usedAt !== null || record.expiresAt <= new Date()) {
    throw new AppError(
      "This verification link is invalid or has expired.",
      400,
      "INVALID_OR_EXPIRED_VERIFICATION_TOKEN",
    );
  }

  const now = new Date();
  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: {
        emailVerified: true,
        emailVerifiedAt: now,
      },
    }),
    prisma.emailVerificationToken.updateMany({
      where: { userId: record.userId, usedAt: null },
      data: { usedAt: now },
    }),
  ]);
}

export async function resendVerificationEmail(email: string): Promise<void> {
  assertEmailConfigured();

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, emailVerified: true },
  });

  if (!user || user.emailVerified) {
    return;
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await prisma.$transaction([
    prisma.emailVerificationToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    }),
    prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  const frontendBase = (env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
  const verifyUrl = `${frontendBase}/verify-email?token=${rawToken}`;

  await sendVerificationEmail({
    to: user.email,
    recipientName: user.name,
    verifyUrl,
  });
}

export async function requestPasswordReset(email: string): Promise<void> {
  assertEmailConfigured();

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true },
  });

  if (!user) {
    return;
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.$transaction([
    prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    }),
    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  const frontendBase = (env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
  const resetUrl = `${frontendBase}/reset-password?token=${rawToken}`;

  await sendPasswordResetEmail({
    to: user.email,
    recipientName: user.name,
    resetUrl,
  });
}

export async function resetPasswordWithToken(input: ResetPasswordInput): Promise<void> {
  const tokenHash = hashToken(input.token);

  const resetRecord = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
    select: { id: true, userId: true, expiresAt: true, usedAt: true },
  });

  if (!resetRecord || resetRecord.usedAt !== null || resetRecord.expiresAt <= new Date()) {
    throw new AppError(
      "This password reset link is invalid or has expired.",
      400,
      "INVALID_OR_EXPIRED_TOKEN",
    );
  }

  const newHash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);
  const now = new Date();

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetRecord.userId },
      data: {
        passwordHash: newHash,
        tokenVersion: { increment: 1 },
      },
    }),
    prisma.passwordResetToken.updateMany({
      where: { userId: resetRecord.userId, usedAt: null },
      data: { usedAt: now },
    }),
  ]);
}
