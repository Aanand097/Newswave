import { Router } from "express";
import {
  getMyApplicationsHandler,
  submitNewsPageApplicationHandler,
  submitReporterApplicationHandler,
} from "../controllers/verification.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { uploadVerificationDoc } from "../middleware/upload.middleware";

const router = Router();

router.use(requireAuth);

router.get("/my", getMyApplicationsHandler);
router.post(
  "/reporter",
  uploadVerificationDoc.single("document"),
  submitReporterApplicationHandler,
);
router.post(
  "/news-page",
  uploadVerificationDoc.single("document"),
  submitNewsPageApplicationHandler,
);

export default router;
