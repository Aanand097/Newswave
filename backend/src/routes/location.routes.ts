import { Router } from "express";
import { getLocationsHandler } from "../controllers/location.controller";

const router = Router();

router.get("/", getLocationsHandler);

export default router;
