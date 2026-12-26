import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name cannot exceed 80 characters"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters"),
  locationId: z
    .string()
    .uuid("Invalid location ID")
    .optional()
    .or(z.literal("").transform(() => undefined)),
  acceptTerms: z.literal(true, {
    message: "You must accept the Terms and Conditions",
  }),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional().default(false),
});

const optionalSafeUrl = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .refine((val) => val.startsWith("http://") || val.startsWith("https://"), {
    message: "URL must use http or https",
  })
  .optional()
  .nullable()
  .or(z.literal("").transform(() => null));

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name cannot exceed 80 characters"),
  bio: z
    .string()
    .trim()
    .max(300, "Bio cannot exceed 300 characters")
    .optional()
    .nullable()
    .or(z.literal("").transform(() => null)),
  locationId: z
    .string()
    .uuid("Invalid location ID")
    .optional()
    .nullable()
    .or(z.literal("").transform(() => null)),
  avatarUrl: optionalSafeUrl,
  coverImageUrl: optionalSafeUrl,
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128, "New password cannot exceed 128 characters"),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from your current password",
    path: ["newPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, "Invalid or missing reset token"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(128, "New password cannot exceed 128 characters"),
});

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(16, "Invalid or missing verification token"),
});

export const resendVerificationSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
