import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { listCategories } from "../services/category.service";

export const getCategoriesHandler = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await listCategories();
  res.json({
    success: true,
    data: categories,
  });
});
