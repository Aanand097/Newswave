import type { Request, Response } from "express";
import { VerificationStatus } from "@prisma/client";
import { z } from "zod";
import {
  approveApplication,
  getMyApplications,
  listAdminApplications,
  rejectApplication,
  submitNewsPageApplication,
  submitReporterApplication,
} from "../services/verification.service";
import { asyncHandler } from "../utils/asyncHandler";
import {
  adminRejectSchema,
  newsPageApplicationSchema,
  reporterApplicationSchema,
} from "../validators/verification.validator";

const statusQuerySchema = z.object({
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
});

export const getMyApplicationsHandler = asyncHandler(async (req: Request, res: Response) => {
  const applications = await getMyApplications(req.user!.id);
  res.json({
    success: true,
    data: applications,
  });
});

export const submitReporterApplicationHandler = asyncHandler(async (req: Request, res: Response) => {
  const input = reporterApplicationSchema.parse(req.body);
  const application = await submitReporterApplication(req.user!.id, input, req.file);
  res.status(201).json({
    success: true,
    data: application,
  });
});

export const submitNewsPageApplicationHandler = asyncHandler(async (req: Request, res: Response) => {
  const input = newsPageApplicationSchema.parse(req.body);
  const application = await submitNewsPageApplication(req.user!.id, input, req.file);
  res.status(201).json({
    success: true,
    data: application,
  });
});

export const listAdminApplicationsHandler = asyncHandler(async (req: Request, res: Response) => {
  const { status } = statusQuerySchema.parse(req.query);
  const applications = await listAdminApplications(status as VerificationStatus | undefined);
  res.json({
    success: true,
    data: applications,
  });
});

export const approveApplicationHandler = asyncHandler(async (req: Request, res: Response) => {
  const application = await approveApplication(String(req.params.id), req.user!.id);
  res.json({
    success: true,
    data: application,
  });
});

export const rejectApplicationHandler = asyncHandler(async (req: Request, res: Response) => {
  const { rejectionReason } = adminRejectSchema.parse(req.body);
  const application = await rejectApplication(
    String(req.params.id),
    req.user!.id,
    rejectionReason,
  );
  res.json({
    success: true,
    data: application,
  });
});
