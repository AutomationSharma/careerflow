"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { applicationSchema } from "@/lib/validations/application";

export type ApplicationState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function createApplication(
  _previous: ApplicationState,
  formData: FormData,
): Promise<ApplicationState> {
  const parsed = applicationSchema.safeParse({
    companyId: formData.get("companyId") || "",
    companyName: formData.get("companyName"),
    jobTitle: formData.get("jobTitle"),
    postingUrl: formData.get("postingUrl") || "",
    location: formData.get("location") || undefined,
    workMode: formData.get("workMode") || undefined,
    employmentType: formData.get("employmentType") || undefined,
    applicationDate: formData.get("applicationDate"),
    status: formData.get("status"),
    salaryMin: formData.get("salaryMin") || "",
    salaryMax: formData.get("salaryMax") || "",
    salaryCurrency: formData.get("salaryCurrency") || "",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  let linkedCompany: { id: string; name: string } | null = null;
  if (parsed.data.companyId) {
    const { data, error } = await supabase
      .from("companies")
      .select("id, name")
      .eq("id", parsed.data.companyId)
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) {
      console.error("Failed to verify linked company:", error.message);
      return { error: "Could not verify the selected company. Please try again." };
    }
    if (!data) {
      return {
        fieldErrors: { companyId: ["Select a company from your own company list"] },
      };
    }
    linkedCompany = data;
  }

  const salaryMin = parsed.data.salaryMin
    ? Number(parsed.data.salaryMin)
    : null;
  const salaryMax = parsed.data.salaryMax
    ? Number(parsed.data.salaryMax)
    : null;

  if (
    salaryMin !== null &&
    salaryMax !== null &&
    salaryMin > salaryMax
  ) {
    return {
      fieldErrors: {
        salaryMax: ["Maximum salary must be greater than or equal to minimum salary"],
      },
    };
  }

  const { error } = await supabase.from("job_applications").insert({
    user_id: user.id,
    company_id: linkedCompany?.id ?? null,
    company_name: linkedCompany?.name ?? parsed.data.companyName,
    job_title: parsed.data.jobTitle,
    posting_url: parsed.data.postingUrl || null,
    location: parsed.data.location || null,
    work_mode: parsed.data.workMode || null,
    employment_type: parsed.data.employmentType || null,
    application_date: parsed.data.applicationDate,
    status: parsed.data.status,
    salary_min: salaryMin,
    salary_max: salaryMax,
    salary_currency: parsed.data.salaryCurrency || null,
    notes: parsed.data.notes || null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/applications");
  redirect("/dashboard/applications");
}

export async function updateApplicationStatus(formData: FormData) {
  const id = formData.get("id")?.toString();
  const status = formData.get("status")?.toString();
  if (!id || !status) return;

  const allowedStatuses = [
    "wishlist",
    "applied",
    "screening",
    "interview",
    "assessment",
    "offer",
    "rejected",
  ];
  if (!allowedStatuses.includes(status)) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  await supabase
    .from("job_applications")
    .update({ status })
    .eq("id", id)
    .eq("user_id", user.id)
    .is("archived_at", null);

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/applications");
}

export async function archiveApplication(formData: FormData) {
  const id = formData.get("id")?.toString();
  if (!id) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  await supabase
    .from("job_applications")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/applications");
}

export async function deleteApplication(formData: FormData) {
  const id = formData.get("id")?.toString();
  if (!id) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  await supabase
    .from("job_applications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/applications");
}
