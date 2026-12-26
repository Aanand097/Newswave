import { z } from "zod";

export const reporterApplicationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name cannot exceed 100 characters"),
  experience: z
    .string()
    .trim()
    .min(10, "Please describe your journalism experience (at least 10 characters)")
    .max(1000, "Experience cannot exceed 1000 characters"),
  organization: z
    .string()
    .trim()
    .max(120, "Organization name cannot exceed 120 characters")
    .optional()
    .or(z.literal("").transform(() => undefined)),
  contactInfo: z
    .string()
    .trim()
    .min(5, "Please provide valid contact information")
    .max(150, "Contact info cannot exceed 150 characters"),
  reason: z
    .string()
    .trim()
    .min(15, "Please explain your reason for applying (at least 15 characters)")
    .max(1500, "Reason cannot exceed 1500 characters"),
});

export const newsPageApplicationSchema = z.object({
  pageName: z
    .string()
    .trim()
    .min(2, "News Page name must be at least 2 characters")
    .max(120, "News Page name cannot exceed 120 characters"),
  pageDescription: z
    .string()
    .trim()
    .min(15, "Please provide an organization description (at least 15 characters)")
    .max(1500, "Description cannot exceed 1500 characters"),
  officialUrl: z
    .string()
    .trim()
    .url("Please enter a valid official website or social media URL")
    .refine((val) => val.startsWith("http://") || val.startsWith("https://"), {
      message: "URL must start with http:// or https://",
    }),
  contactInfo: z
    .string()
    .trim()
    .min(5, "Please provide valid contact information")
    .max(150, "Contact info cannot exceed 150 characters"),
});

export const adminRejectSchema = z.object({
  rejectionReason: z
    .string()
    .trim()
    .min(5, "Please provide a clear rejection reason (at least 5 characters)")
    .max(500, "Rejection reason cannot exceed 500 characters"),
});

export type ReporterApplicationInput = z.infer<typeof reporterApplicationSchema>;
export type NewsPageApplicationInput = z.infer<typeof newsPageApplicationSchema>;
export type AdminRejectInput = z.infer<typeof adminRejectSchema>;
