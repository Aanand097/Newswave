import type { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler";
import { newsListQuerySchema, newsSearchQuerySchema } from "../validators/news.validator";
import {
  getFeaturedNews,
  getNewsById,
  getTrendingNews,
  listNews,
  searchNews,
} from "../services/news.service";

const limitQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).optional(),
});

export const getNewsListHandler = asyncHandler(async (req: Request, res: Response) => {
  const query = newsListQuerySchema.parse(req.query);
  const result = await listNews(query);
  res.json({
    success: true,
    data: result.items,
    pagination: result.pagination,
  });
});

export const getFeaturedNewsHandler = asyncHandler(async (req: Request, res: Response) => {
  const { limit } = limitQuerySchema.parse(req.query);
  const items = await getFeaturedNews(limit ?? 4);
  res.json({
    success: true,
    data: items,
  });
});

export const getTrendingNewsHandler = asyncHandler(async (req: Request, res: Response) => {
  const { limit } = limitQuerySchema.parse(req.query);
  const items = await getTrendingNews(limit ?? 5);
  res.json({
    success: true,
    data: items,
  });
});

export const searchNewsHandler = asyncHandler(async (req: Request, res: Response) => {
  const query = newsSearchQuerySchema.parse(req.query);
  const result = await searchNews(query);
  res.json({
    success: true,
    data: result.items,
    filters: result.filters,
    pagination: result.pagination,
  });
});

export const getNewsByIdHandler = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const article = await getNewsById(id);
  res.json({
    success: true,
    data: article,
  });
});
