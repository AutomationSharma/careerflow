import { z } from "zod";

export const applicationSchema = z.object({
  companyId: z.string().uuid().optional().or(z.literal("")),
  companyName: z.string().trim().min(1, "Company name is required").max(160),
  jobTitle: z.string().trim().min(1, "Job title is required").max(160),
  postingUrl: z
    .string()
    .trim()
    .url("Enter a valid URL")
    .max(2048)
    .optional()
    .or(z.literal("")),
  location: z.string().trim().max(160).optional(),
  workMode: z.enum(["remote", "hybrid", "on_site"]).optional().or(z.literal("")),
  employmentType: z
    .enum(["full_time", "part_time", "contract", "internship"])
    .optional()
    .or(z.literal("")),
  applicationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date"),
  status: z.enum([
    "wishlist",
    "applied",
    "screening",
    "interview",
    "assessment",
    "offer",
    "rejected",
  ]),
  salaryMin: z
    .string()
    .trim()
    .refine((value) => value === "" || (!Number.isNaN(Number(value)) && Number(value) >= 0))
    .optional(),
  salaryMax: z
    .string()
    .trim()
    .refine((value) => value === "" || (!Number.isNaN(Number(value)) && Number(value) >= 0))
    .optional(),
  salaryCurrency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/)
    .optional()
    .or(z.literal("")),
  notes: z.string().trim().max(5000).optional(),
});
