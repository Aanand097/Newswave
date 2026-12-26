import { Router } from "express";
import {
  approveApplicationHandler,
  listAdminApplicationsHandler,
  rejectApplicationHandler,
} from "../controllers/verification.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth, requireRole(["ADMIN"]));

router.get("/verifications", listAdminApplicationsHandler);
router.post("/verifications/:id/approve", approveApplicationHandler);
router.post("/verifications/:id/reject", rejectApplicationHandler);

export default router;
