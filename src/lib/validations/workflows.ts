import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => value === "" || /^https?:\/\//i.test(value), "Enter an http(s) URL")
  .optional();

export const companySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Company name is required").max(160),
  website: optionalUrl,
  industry: z.string().trim().max(120).optional(),
  location: z.string().trim().max(160).optional(),
  description: z.string().trim().max(5000).optional(),
  recruiterName: z.string().trim().max(160).optional(),
  recruiterEmail: z.union([z.email(), z.literal("")]).optional(),
  notes: z.string().trim().max(5000).optional(),
});

export const calendarEventSchema = z.object({
  id: z.string().uuid().optional(),
  applicationId: z.union([z.string().uuid(), z.literal("")]).optional(),
  title: z.string().trim().min(1, "Title is required").max(200),
  eventType: z.enum(["interview", "follow_up", "deadline", "task", "other"]),
  startsAt: z.string().min(1, "Start date and time are required"),
  endsAt: z.string().optional(),
  allDay: z.boolean(),
  description: z.string().trim().max(5000).optional(),
});

export const interviewSchema = z.object({
  id: z.string().uuid().optional(),
  applicationId: z.union([z.string().uuid(), z.literal("")]).optional(),
  title: z.string().trim().min(1, "Interview title is required").max(200),
  scheduledAt: z.string().optional(),
  durationMinutes: z.string().optional(),
  location: z.string().trim().max(300).optional(),
  meetingUrl: optionalUrl,
  interviewerName: z.string().trim().max(160).optional(),
  interviewerEmail: z.union([z.email(), z.literal("")]).optional(),
  status: z.enum(["scheduled", "completed", "cancelled"]),
  notes: z.string().trim().max(5000).optional(),
  feedback: z.string().trim().max(5000).optional(),
  outcome: z.string().trim().max(1000).optional(),
});

export const taskSchema = z.object({
  id: z.string().uuid().optional(),
  applicationId: z.union([z.string().uuid(), z.literal("")]).optional(),
  title: z.string().trim().min(1, "Task title is required").max(200),
  description: z.string().trim().max(5000).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  dueAt: z.string().optional(),
});

export const resumeMetadataSchema = z.object({
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(1000).optional(),
  filePath: z.string().min(1).max(500),
  fileName: z.string().min(1).max(255),
  fileSize: z.number().int().positive().max(6 * 1024 * 1024),
  mimeType: z.enum([
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ]),
});

export const resumeDetailsSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(1000).optional(),
});

export function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export function formOptionalString(formData: FormData, key: string): string | undefined {
  const value = formString(formData, key).trim();
  return value || undefined;
}

export function localDateTimeToIso(value: string, offsetMinutes: string): string | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  const offset = Number(offsetMinutes);
  if (!match || !Number.isInteger(offset) || Math.abs(offset) > 840) return null;

  const [, year, month, day, hour, minute] = match;
  const localDate = new Date(0);
  localDate.setUTCFullYear(Number(year), Number(month) - 1, Number(day));
  localDate.setUTCHours(Number(hour), Number(minute), 0, 0);
  if (
    localDate.getUTCFullYear() !== Number(year) ||
    localDate.getUTCMonth() !== Number(month) - 1 ||
    localDate.getUTCDate() !== Number(day) ||
    Number(hour) > 23 ||
    Number(minute) > 59
  ) {
    return null;
  }
  const timestamp = localDate.getTime() + offset * 60_000;

  return new Date(timestamp).toISOString();
}
