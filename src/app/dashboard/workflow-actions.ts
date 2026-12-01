"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  calendarEventSchema,
  companySchema,
  formOptionalString,
  formString,
  interviewSchema,
  localDateTimeToIso,
  resumeDetailsSchema,
  resumeMetadataSchema,
  taskSchema,
} from "@/lib/validations/workflows";
import { requireUser } from "@/lib/supabase/require-user";

function fail(path: string, reason: string): never {
  redirect(`${path}?error=${reason}`);
}

function refresh(...paths: string[]) {
  for (const path of paths) revalidatePath(path);
}

export async function saveCompany(formData: FormData) {
  const parsed = companySchema.safeParse({
    id: formOptionalString(formData, "id"),
    name: formString(formData, "name"),
    website: formString(formData, "website"),
    industry: formString(formData, "industry"),
    location: formString(formData, "location"),
    description: formString(formData, "description"),
    recruiterName: formString(formData, "recruiterName"),
    recruiterEmail: formString(formData, "recruiterEmail"),
    notes: formString(formData, "notes"),
  });
  if (!parsed.success) fail("/dashboard/companies", "invalid");

  const { supabase, user } = await requireUser();
  const values = {
    name: parsed.data.name,
    website: parsed.data.website || null,
    industry: parsed.data.industry || null,
    location: parsed.data.location || null,
    description: parsed.data.description || null,
    recruiter_name: parsed.data.recruiterName || null,
    recruiter_email: parsed.data.recruiterEmail || null,
    notes: parsed.data.notes || null,
  };
  const result = parsed.data.id
    ? await supabase
        .from("companies")
        .update(values)
        .eq("id", parsed.data.id)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle()
    : await supabase
        .from("companies")
        .insert({ ...values, user_id: user.id })
        .select("id")
        .single();

  if (result.error) {
    console.error("Failed to save company:", result.error.message);
    fail("/dashboard/companies", "save");
  }
  if (!result.data) fail("/dashboard/companies", "not-found");
  refresh("/dashboard/companies", "/dashboard/interviews", "/dashboard");
  redirect("/dashboard/companies?saved=1");
}

export async function deleteCompany(formData: FormData) {
  const id = formString(formData, "id");
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("companies")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Failed to delete company:", error.message);
    fail("/dashboard/companies", "delete");
  }
  if (!data) fail("/dashboard/companies", "not-found");
  refresh("/dashboard/companies", "/dashboard/applications", "/dashboard");
  redirect("/dashboard/companies?deleted=1");
}

export async function saveCalendarEvent(formData: FormData) {
  const startsAt = localDateTimeToIso(
    formString(formData, "startsAt"),
    formString(formData, "startsAtTimezoneOffset"),
  );
  const endsAtValue = formString(formData, "endsAt");
  const endsAt = endsAtValue
    ? localDateTimeToIso(endsAtValue, formString(formData, "endsAtTimezoneOffset"))
    : null;
  if (!startsAt || (endsAtValue && !endsAt)) fail("/dashboard/calendar", "invalid-time");
  const parsed = calendarEventSchema.safeParse({
    id: formOptionalString(formData, "id"),
    applicationId: formString(formData, "applicationId"),
    title: formString(formData, "title"),
    eventType: formString(formData, "eventType"),
    startsAt,
    endsAt: endsAt ?? "",
    allDay: formString(formData, "allDay") === "on",
    description: formString(formData, "description"),
  });
  if (!parsed.success) fail("/dashboard/calendar", "invalid");
  if (endsAt && endsAt < startsAt) fail("/dashboard/calendar", "invalid-range");

  const { supabase, user } = await requireUser();
  const values = {
    application_id: parsed.data.applicationId || null,
    title: parsed.data.title,
    event_type: parsed.data.eventType,
    starts_at: startsAt,
    ends_at: endsAt,
    all_day: parsed.data.allDay,
    description: parsed.data.description || null,
  };
  const result = parsed.data.id
    ? await supabase
        .from("calendar_events")
        .update(values)
        .eq("id", parsed.data.id)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle()
    : await supabase
        .from("calendar_events")
        .insert({ ...values, user_id: user.id })
        .select("id")
        .single();
  if (result.error) {
    console.error("Failed to save calendar event:", result.error.message);
    fail("/dashboard/calendar", "save");
  }
  if (!result.data) fail("/dashboard/calendar", "not-found");
  refresh("/dashboard/calendar", "/dashboard");
  redirect("/dashboard/calendar?saved=1");
}

export async function setCalendarEventCompleted(formData: FormData) {
  const id = formString(formData, "id");
  const completed = formString(formData, "completed") === "true";
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("calendar_events")
    .update({ completed })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Failed to update calendar event:", error.message);
    fail("/dashboard/calendar", "update");
  }
  if (!data) fail("/dashboard/calendar", "not-found");
  refresh("/dashboard/calendar", "/dashboard");
  redirect("/dashboard/calendar?updated=1");
}

export async function deleteCalendarEvent(formData: FormData) {
  const id = formString(formData, "id");
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("calendar_events")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Failed to delete calendar event:", error.message);
    fail("/dashboard/calendar", "delete");
  }
  if (!data) fail("/dashboard/calendar", "not-found");
  refresh("/dashboard/calendar", "/dashboard");
  redirect("/dashboard/calendar?deleted=1");
}

export async function saveInterview(formData: FormData) {
  const scheduledAtValue = formString(formData, "scheduledAt");
  const scheduledAt = scheduledAtValue
    ? localDateTimeToIso(
        scheduledAtValue,
        formString(formData, "scheduledAtTimezoneOffset"),
      )
    : null;
  if (scheduledAtValue && !scheduledAt) fail("/dashboard/interviews", "invalid-time");
  const parsed = interviewSchema.safeParse({
    id: formOptionalString(formData, "id"),
    applicationId: formString(formData, "applicationId"),
    title: formString(formData, "title"),
    scheduledAt: scheduledAt ?? "",
    durationMinutes: formString(formData, "durationMinutes"),
    location: formString(formData, "location"),
    meetingUrl: formString(formData, "meetingUrl"),
    interviewerName: formString(formData, "interviewerName"),
    interviewerEmail: formString(formData, "interviewerEmail"),
    status: formString(formData, "status"),
    notes: formString(formData, "notes"),
    feedback: formString(formData, "feedback"),
    outcome: formString(formData, "outcome"),
  });
  if (!parsed.success) fail("/dashboard/interviews", "invalid");

  const durationMinutes = parsed.data.durationMinutes
    ? Number(parsed.data.durationMinutes)
    : null;
  if (
    durationMinutes !== null &&
    (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 1440)
  ) {
    fail("/dashboard/interviews", "invalid-duration");
  }

  const { supabase, user } = await requireUser();
  const values = {
    application_id: parsed.data.applicationId || null,
    title: parsed.data.title,
    scheduled_at: scheduledAt,
    duration_minutes: durationMinutes,
    location: parsed.data.location || null,
    meeting_url: parsed.data.meetingUrl || null,
    interviewer_name: parsed.data.interviewerName || null,
    interviewer_email: parsed.data.interviewerEmail || null,
    status: parsed.data.status,
    notes: parsed.data.notes || null,
    feedback: parsed.data.feedback || null,
    outcome: parsed.data.outcome || null,
  };
  const result = parsed.data.id
    ? await supabase
        .from("interviews")
        .update(values)
        .eq("id", parsed.data.id)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle()
    : await supabase
        .from("interviews")
        .insert({ ...values, user_id: user.id })
        .select("id")
        .single();
  if (result.error) {
    console.error("Failed to save interview:", result.error.message);
    fail("/dashboard/interviews", "save");
  }
  if (!result.data) fail("/dashboard/interviews", "not-found");
  refresh("/dashboard/interviews", "/dashboard/calendar", "/dashboard");
  redirect("/dashboard/interviews?saved=1");
}

export async function deleteInterview(formData: FormData) {
  const id = formString(formData, "id");
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("interviews")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Failed to delete interview:", error.message);
    fail("/dashboard/interviews", "delete");
  }
  if (!data) fail("/dashboard/interviews", "not-found");
  refresh("/dashboard/interviews", "/dashboard");
  redirect("/dashboard/interviews?deleted=1");
}

export async function saveTask(formData: FormData) {
  const dueAtValue = formString(formData, "dueAt");
  const dueAt = dueAtValue
    ? localDateTimeToIso(dueAtValue, formString(formData, "dueAtTimezoneOffset"))
    : null;
  if (dueAtValue && !dueAt) fail("/dashboard/tasks", "invalid-time");
  const parsed = taskSchema.safeParse({
    id: formOptionalString(formData, "id"),
    applicationId: formString(formData, "applicationId"),
    title: formString(formData, "title"),
    description: formString(formData, "description"),
    priority: formString(formData, "priority"),
    dueAt: dueAt ?? "",
  });
  if (!parsed.success) fail("/dashboard/tasks", "invalid");

  const { supabase, user } = await requireUser();
  const values = {
    application_id: parsed.data.applicationId || null,
    title: parsed.data.title,
    description: parsed.data.description || null,
    priority: parsed.data.priority,
    due_at: dueAt,
  };
  const result = parsed.data.id
    ? await supabase
        .from("tasks")
        .update(values)
        .eq("id", parsed.data.id)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle()
    : await supabase
        .from("tasks")
        .insert({ ...values, user_id: user.id })
        .select("id")
        .single();
  if (result.error) {
    console.error("Failed to save task:", result.error.message);
    fail("/dashboard/tasks", "save");
  }
  if (!result.data) fail("/dashboard/tasks", "not-found");
  refresh("/dashboard/tasks", "/dashboard");
  redirect("/dashboard/tasks?saved=1");
}

export async function setTaskCompleted(formData: FormData) {
  const id = formString(formData, "id");
  const completed = formString(formData, "completed") === "true";
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("tasks")
    .update({
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Failed to update task completion:", error.message);
    fail("/dashboard/tasks", "update");
  }
  if (!data) fail("/dashboard/tasks", "not-found");
  refresh("/dashboard/tasks", "/dashboard");
  redirect("/dashboard/tasks?updated=1");
}

export async function deleteTask(formData: FormData) {
  const id = formString(formData, "id");
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Failed to delete task:", error.message);
    fail("/dashboard/tasks", "delete");
  }
  if (!data) fail("/dashboard/tasks", "not-found");
  refresh("/dashboard/tasks", "/dashboard");
  redirect("/dashboard/tasks?deleted=1");
}

export async function saveResumeMetadata(input: unknown) {
  const parsed = resumeMetadataSchema.safeParse(input);
  if (!parsed.success) return { error: "Resume details are invalid." };

  const { supabase, user } = await requireUser();
  const { filePath, ...details } = parsed.data;
  if (!filePath.startsWith(`${user.id}/`) || filePath.includes("..")) {
    return { error: "That file path is not valid for this account." };
  }
  const { data, error } = await supabase
    .from("resumes")
    .insert({
      user_id: user.id,
      name: details.name,
      description: details.description || null,
      file_path: filePath,
      file_name: details.fileName,
      file_size: details.fileSize,
      mime_type: details.mimeType,
    })
    .select("id")
    .single();
  if (error) {
    console.error("Failed to save resume metadata:", error.message);
    return { error: "The file uploaded but its details could not be saved." };
  }
  refresh("/dashboard/resumes", "/dashboard");
  return { id: data.id };
}

export async function updateResumeDetails(formData: FormData) {
  const parsed = resumeDetailsSchema.safeParse({
    id: formString(formData, "id"),
    name: formString(formData, "name"),
    description: formString(formData, "description"),
  });
  if (!parsed.success) fail("/dashboard/resumes", "invalid");

  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("resumes")
    .update({
      name: parsed.data.name,
      description: parsed.data.description || null,
    })
    .eq("id", parsed.data.id)
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Failed to update resume details:", error.message);
    fail("/dashboard/resumes", "update");
  }
  if (!data) fail("/dashboard/resumes", "not-found");
  refresh("/dashboard/resumes");
  redirect("/dashboard/resumes?updated=1");
}

export async function deleteResume(formData: FormData) {
  const id = formString(formData, "id");
  const { supabase, user } = await requireUser();
  const { data: resume, error: lookupError } = await supabase
    .from("resumes")
    .select("id, file_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();
  if (lookupError) {
    console.error("Failed to find resume for deletion:", lookupError.message);
    fail("/dashboard/resumes", "delete");
  }
  if (!resume) fail("/dashboard/resumes", "not-found");

  const { error: applicationError } = await supabase
    .from("job_applications")
    .update({ resume_version_id: null })
    .eq("resume_version_id", id)
    .eq("user_id", user.id);
  if (applicationError) {
    console.error("Failed to unlink resume from applications:", applicationError.message);
    fail("/dashboard/resumes", "delete");
  }

  const { error: storageError } = await supabase.storage
    .from("resumes")
    .remove([resume.file_path]);
  if (storageError) {
    console.error("Failed to remove resume file:", storageError.message);
    fail("/dashboard/resumes", "file-delete");
  }
  const { data, error } = await supabase
    .from("resumes")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error("Failed to mark resume deleted:", error.message);
    fail("/dashboard/resumes", "metadata-delete");
  }
  if (!data) fail("/dashboard/resumes", "not-found");
  refresh("/dashboard/resumes", "/dashboard/applications", "/dashboard");
  redirect("/dashboard/resumes?deleted=1");
}
