import { Router } from "express";
import {
  getFeaturedNewsHandler,
  getNewsByIdHandler,
  getNewsListHandler,
  getTrendingNewsHandler,
  searchNewsHandler,
} from "../controllers/news.controller";

const router = Router();

router.get("/featured", getFeaturedNewsHandler);
router.get("/trending", getTrendingNewsHandler);
router.get("/search", searchNewsHandler);
router.get("/", getNewsListHandler);
router.get("/:id", getNewsByIdHandler);

export default router;
