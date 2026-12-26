import { UserRole, VerificationStatus, VerificationType } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../middleware/errorHandler";
import type {
  NewsPageApplicationInput,
  ReporterApplicationInput,
} from "../validators/verification.validator";

const applicationInclude = {
  user: {
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      role: true,
      isVerified: true,
      createdAt: true,
      location: {
        select: {
          id: true,
          name: true,
          province: true,
        },
      },
    },
  },
  reviewedBy: {
    select: {
      id: true,
      name: true,
      username: true,
    },
  },
} as const;

export async function getMyApplications(userId: string) {
  return prisma.verificationApplication.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      reviewedBy: {
        select: {
          id: true,
          name: true,
          username: true,
        },
      },
    },
  });
}

export async function submitReporterApplication(
  userId: string,
  input: ReporterApplicationInput,
  file?: Express.Multer.File,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (user.role === UserRole.REPORTER || user.role === UserRole.ADMIN) {
    throw new AppError("Your account already has Reporter or Admin privileges", 400, "ALREADY_VERIFIED_ROLE");
  }

  const existingPending = await prisma.verificationApplication.findFirst({
    where: {
      userId,
      type: VerificationType.REPORTER,
      status: VerificationStatus.PENDING,
    },
    select: { id: true },
  });

  if (existingPending) {
    throw new AppError(
      "You already have a pending Reporter verification application",
      409,
      "DUPLICATE_PENDING_APPLICATION",
    );
  }

  if (!file) {
    throw new AppError(
      "Please upload a Press ID or supporting verification document",
      400,
      "DOCUMENT_REQUIRED",
    );
  }

  return prisma.verificationApplication.create({
    data: {
      userId,
      type: VerificationType.REPORTER,
      status: VerificationStatus.PENDING,
      fullName: input.fullName,
      experience: input.experience,
      organization: input.organization ?? null,
      contactInfo: input.contactInfo,
      reason: input.reason,
      documentUrl: `/uploads/verification/${file.filename}`,
      documentName: file.originalname,
      documentMimeType: file.mimetype,
    },
  });
}

export async function submitNewsPageApplication(
  userId: string,
  input: NewsPageApplicationInput,
  file?: Express.Multer.File,
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (user.role === UserRole.NEWS_PAGE || user.role === UserRole.ADMIN) {
    throw new AppError("Your account already has News Page or Admin privileges", 400, "ALREADY_VERIFIED_ROLE");
  }

  const existingPending = await prisma.verificationApplication.findFirst({
    where: {
      userId,
      type: VerificationType.NEWS_PAGE,
      status: VerificationStatus.PENDING,
    },
    select: { id: true },
  });

  if (existingPending) {
    throw new AppError(
      "You already have a pending News Page verification application",
      409,
      "DUPLICATE_PENDING_APPLICATION",
    );
  }

  return prisma.verificationApplication.create({
    data: {
      userId,
      type: VerificationType.NEWS_PAGE,
      status: VerificationStatus.PENDING,
      pageName: input.pageName,
      pageDescription: input.pageDescription,
      officialUrl: input.officialUrl,
      contactInfo: input.contactInfo,
      documentUrl: file ? `/uploads/verification/${file.filename}` : null,
      documentName: file ? file.originalname : null,
      documentMimeType: file ? file.mimetype : null,
    },
  });
}

export async function listAdminApplications(status?: VerificationStatus) {
  return prisma.verificationApplication.findMany({
    where: status ? { status } : undefined,
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: applicationInclude,
  });
}

export async function approveApplication(applicationId: string, adminId: string) {
  return prisma.$transaction(async (tx) => {
    const application = await tx.verificationApplication.findUnique({
      where: { id: applicationId },
    });

    if (!application) {
      throw new AppError("Verification application not found", 404, "APPLICATION_NOT_FOUND");
    }

    if (application.status !== VerificationStatus.PENDING) {
      throw new AppError("Only pending applications can be approved", 400, "ALREADY_REVIEWED");
    }

    const targetRole =
      application.type === VerificationType.REPORTER
        ? UserRole.REPORTER
        : UserRole.NEWS_PAGE;

    const updatedApp = await tx.verificationApplication.update({
      where: { id: applicationId },
      data: {
        status: VerificationStatus.APPROVED,
        rejectionReason: null,
        reviewedById: adminId,
        reviewedAt: new Date(),
      },
      include: applicationInclude,
    });

    await tx.user.update({
      where: { id: application.userId },
      data: {
        role: targetRole,
        isVerified: true,
        verifiedAt: new Date(),
      },
    });

    return updatedApp;
  });
}

export async function rejectApplication(
  applicationId: string,
  adminId: string,
  rejectionReason: string,
) {
  const application = await prisma.verificationApplication.findUnique({
    where: { id: applicationId },
  });

  if (!application) {
    throw new AppError("Verification application not found", 404, "APPLICATION_NOT_FOUND");
  }

  if (application.status !== VerificationStatus.PENDING) {
    throw new AppError("Only pending applications can be rejected", 400, "ALREADY_REVIEWED");
  }

  return prisma.verificationApplication.update({
    where: { id: applicationId },
    data: {
      status: VerificationStatus.REJECTED,
      rejectionReason,
      reviewedById: adminId,
      reviewedAt: new Date(),
    },
    include: applicationInclude,
  });
}
