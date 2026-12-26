import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserRole } from "@prisma/client";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { AppError } from "../middleware/errorHandler";
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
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

export function signAuthToken(userId: string, rememberMe = false): string {
  const expiresIn = rememberMe ? "30d" : "1d";
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn });
}

export async function registerUser(input: RegisterInput) {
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

  const user = await prisma.user.create({
    data: {
      name: input.name,
      username,
      email: input.email,
      passwordHash,
      role: UserRole.USER, // Enforce default USER role on public registration
      locationId: input.locationId ?? null,
    },
    select: safeUserSelect,
  });

  const token = signAuthToken(user.id, false);
  return { user, token };
}

export async function loginUser(input: LoginInput) {
  const userRecord = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      ...safeUserSelect,
      passwordHash: true,
    },
  });

  if (!userRecord) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  const isMatch = await bcrypt.compare(input.password, userRecord.passwordHash);
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  const { passwordHash: _removed, ...safeUser } = userRecord;
  const token = signAuthToken(safeUser.id, input.rememberMe);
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
