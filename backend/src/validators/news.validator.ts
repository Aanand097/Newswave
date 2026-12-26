import { z } from "zod";

const optionalTrimmedString = z
  .string()
  .trim()
  .transform((val) => (val === "" ? undefined : val))
  .optional();

const dateParamSchema = z
  .string()
  .trim()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Must be a valid ISO date or YYYY-MM-DD string",
  })
  .optional();

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1, "page must be at least 1").default(1),
  limit: z.coerce.number().int().min(1, "limit must be at least 1").max(50, "limit cannot exceed 50").default(10),
});

export const newsListQuerySchema = paginationQuerySchema.extend({
  category: optionalTrimmedString,
  province: optionalTrimmedString,
  district: optionalTrimmedString,
  municipality: optionalTrimmedString,
  language: z.enum(["EN", "NE", "BILINGUAL"]).optional(),
});

export const newsSearchQuerySchema = paginationQuerySchema
  .extend({
    q: optionalTrimmedString,
    category: optionalTrimmedString,
    province: optionalTrimmedString,
    district: optionalTrimmedString,
    municipality: optionalTrimmedString,
    from: dateParamSchema,
    to: dateParamSchema,
    sort: z.enum(["latest", "popular"]).default("latest"),
  })
  .refine(
    (data) => {
      if (data.from && data.to) {
        return new Date(data.from).getTime() <= new Date(data.to).getTime();
      }
      return true;
    },
    {
      message: "'from' date must be earlier than or equal to 'to' date",
      path: ["from"],
    },
  );

export const locationQuerySchema = z.object({
  level: z.enum(["PROVINCE", "DISTRICT", "MUNICIPALITY", "LOCAL_AREA"]).optional(),
  province: optionalTrimmedString,
  district: optionalTrimmedString,
});

export type NewsListQuery = z.infer<typeof newsListQuerySchema>;
export type NewsSearchQuery = z.infer<typeof newsSearchQuerySchema>;
export type LocationQuery = z.infer<typeof locationQuerySchema>;
