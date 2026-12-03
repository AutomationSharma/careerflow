import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validations/auth";

export const instant = false;

export async function updateProfile(formData: FormData) {
  "use server";

  const parsed = profileSchema.safeParse({
    fullName: formData.get("fullName"),
    headline: formData.get("headline") || undefined,
    location: formData.get("location") || undefined,
  });
  if (!parsed.success) redirect("/dashboard/settings?error=invalid");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      headline: parsed.data.headline ?? null,
      location: parsed.data.location ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  redirect(error ? "/dashboard/settings?error=save" : "/dashboard/settings?saved=1");
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, headline, location")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      <h1 className="text-2xl font-semibold">Profile settings</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Manage the details used across CareerFlow.</p>
      {params.saved && (
        <p className="mt-5 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
          Profile updated successfully.
        </p>
      )}
      {params.error && (
        <p className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {params.error === "save" ? "We couldn’t update your profile." : "Check the profile fields and try again."}
        </p>
      )}
      <form action={updateProfile} className="mt-6 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
        <div className="grid gap-5 sm:grid-cols-2">
          <ProfileField label="Full name" name="fullName" defaultValue={profile?.full_name ?? ""} />
          <ProfileField label="Location" name="location" defaultValue={profile?.location ?? ""} placeholder="City, country" />
        </div>
        <div className="mt-5">
          <ProfileField label="Professional headline" name="headline" defaultValue={profile?.headline ?? ""} placeholder="Product Designer" />
        </div>
        <div className="mt-6 border-t border-[var(--border)] pt-5">
          <button type="submit" className="h-10 rounded-[var(--radius-md)] bg-[var(--primary)] px-4 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(91,97,230,.18)] hover:bg-[var(--primary-strong)]">
            Save changes
          </button>
        </div>
      </form>
      <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="text-xs font-semibold">Email address</p>
        <p className="mt-2 text-sm text-[var(--muted)]">{user?.email}</p>
      </div>
    </div>
  );
}

function ProfileField({
  label,
  name,
  defaultValue,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold">{label}</span>
      <input name={name} defaultValue={defaultValue} placeholder={placeholder} className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none focus:border-[var(--primary)]" />
    </label>
  );
}
