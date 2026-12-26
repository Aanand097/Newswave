import { Router } from "express";
import { getCommunityPulseHandler } from "../controllers/communityPulse.controller";

const router = Router();

router.get("/", getCommunityPulseHandler);

export default router;
