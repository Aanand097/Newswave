-- CreateEnum
CREATE TYPE "VerificationType" AS ENUM ('REPORTER', 'NEWS_PAGE');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "VerificationApplication" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "VerificationType" NOT NULL,
    "status" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "fullName" TEXT,
    "experience" TEXT,
    "organization" TEXT,
    "reason" TEXT,
    "pageName" TEXT,
    "pageDescription" TEXT,
    "officialUrl" TEXT,
    "contactInfo" TEXT NOT NULL,
    "documentUrl" TEXT,
    "documentName" TEXT,
    "documentMimeType" TEXT,
    "rejectionReason" TEXT,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VerificationApplication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VerificationApplication_userId_type_status_idx" ON "VerificationApplication"("userId", "type", "status");

-- CreateIndex
CREATE INDEX "VerificationApplication_status_createdAt_idx" ON "VerificationApplication"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "VerificationApplication" ADD CONSTRAINT "VerificationApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerificationApplication" ADD CONSTRAINT "VerificationApplication_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
