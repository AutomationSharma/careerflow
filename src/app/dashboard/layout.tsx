import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--background)]" />}>
      <AppShell
        userName={profile?.full_name || user?.email?.split("@")[0] || "CareerFlow user"}
        userEmail={user?.email}
      >
        {children}
      </AppShell>
    </Suspense>
  );
}
