import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus } from "lucide-react";
import {
  KanbanBoard,
  type BoardApplication,
} from "./kanban-board";

export const instant = false;

export default async function BoardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be signed in to view your application board.");
  }

  const { data, error } = await supabase
    .from("job_applications")
    .select(
      "id, company_name, job_title, status, location, application_date, posting_url",
    )
    .eq("user_id", user.id)
    .is("archived_at", null)
    .order("application_date", { ascending: false });

  if (error) {
    console.error("Failed to load the application board:", error.message);
    throw new Error("Could not load your application board. Please try again.");
  }

  return (
    <div className="mx-auto max-w-[1800px] p-4 sm:p-6">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Kanban board</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Move applications through your job-search pipeline.
          </p>
        </div>
        <Link
          href="/dashboard/applications/new"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-white"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Add application</span>
        </Link>
      </div>
      <KanbanBoard applications={(data ?? []) as BoardApplication[]} />
    </div>
  );
}
