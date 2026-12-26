import { Router } from "express";
import {
  changePasswordHandler,
  getUserActivityHandler,
  updateProfileHandler,
} from "../controllers/user.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);

router.get("/activity", getUserActivityHandler);
router.put("/profile", updateProfileHandler);
router.put("/change-password", changePasswordHandler);

export default router;
