"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const updateBoardStatusSchema = z.object({
  applicationId: z.string().uuid(),
  status: z.enum([
    "wishlist",
    "applied",
    "screening",
    "interview",
    "assessment",
    "offer",
    "rejected",
  ]),
});

export async function updateBoardApplicationStatus(
  applicationId: string,
  status: string,
): Promise<{ error?: string }> {
  const parsed = updateBoardStatusSchema.safeParse({ applicationId, status });
  if (!parsed.success) {
    return { error: "That application or status is invalid. Refresh and try again." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { data, error } = await supabase
    .from("job_applications")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.applicationId)
    .eq("user_id", user.id)
    .is("archived_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Failed to update application board status:", error.message);
    return { error: "Could not update the application status. Please try again." };
  }

  if (!data) {
    return { error: "Application not found or no longer active. Refresh the board." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/board");
  revalidatePath("/dashboard/applications");

  return {};
}
