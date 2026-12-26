import type { Request, Response } from "express";
import {
  changeUserPassword,
  getUserActivity,
  updateUserProfile,
} from "../services/auth.service";
import { asyncHandler } from "../utils/asyncHandler";
import { changePasswordSchema, updateProfileSchema } from "../validators/auth.validator";

export const updateProfileHandler = asyncHandler(async (req: Request, res: Response) => {
  const input = updateProfileSchema.parse(req.body);
  const updatedUser = await updateUserProfile(req.user!.id, input);
  res.json({
    success: true,
    data: updatedUser,
  });
});

export const changePasswordHandler = asyncHandler(async (req: Request, res: Response) => {
  const input = changePasswordSchema.parse(req.body);
  await changeUserPassword(req.user!.id, input);
  res.json({
    success: true,
    data: { message: "Password updated successfully" },
  });
});

export const getUserActivityHandler = asyncHandler(async (req: Request, res: Response) => {
  const activity = await getUserActivity(req.user!.id);
  res.json({
    success: true,
    data: activity,
  });
});
