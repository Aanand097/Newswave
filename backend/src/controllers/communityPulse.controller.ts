import type { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler";
import { listCommunityPulse } from "../services/communityPulse.service";

const limitQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).optional(),
});

export const getCommunityPulseHandler = asyncHandler(async (req: Request, res: Response) => {
  const { limit } = limitQuerySchema.parse(req.query);
  const reports = await listCommunityPulse(limit ?? 10);
  res.json({
    success: true,
    data: reports,
  });
});
