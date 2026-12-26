import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { locationQuerySchema } from "../validators/news.validator";
import { listLocations } from "../services/location.service";

export const getLocationsHandler = asyncHandler(async (req: Request, res: Response) => {
  const query = locationQuerySchema.parse(req.query);
  const locations = await listLocations(query);
  res.json({
    success: true,
    data: locations,
  });
});
