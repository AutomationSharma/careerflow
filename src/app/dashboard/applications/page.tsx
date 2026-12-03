import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  archiveApplication,
  deleteApplication,
  updateApplicationStatus,
} from "./actions";

export const instant = false;

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const params = await searchParams;
  const showArchived = params.view === "archived";
  const supabase = await createClient();

  let query = supabase
    .from("job_applications")
    .select("id, company_name, job_title, status, application_date, archived_at")
    .order("application_date", { ascending: false });

  query = showArchived
    ? query.not("archived_at", "is", null)
    : query.is("archived_at", null);

  const { data: applications } = await query;

  return (
    <div className="mx-auto max-w-[1500px] p-4 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Applications</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Track every opportunity from wishlist to offer.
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

      <div className="mt-6 flex gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 w-fit">
        <Link
          href="/dashboard/applications"
          className={`rounded-[var(--radius-sm)] px-3 py-2 text-xs font-semibold ${
            !showArchived
              ? "bg-[var(--primary)] text-white"
              : "border border-[var(--border)]"
          }`}
        >
          Active
        </Link>
        <Link
          href="/dashboard/applications?view=archived"
          className={`rounded-[var(--radius-sm)] px-3 py-2 text-xs font-semibold ${
            showArchived
              ? "bg-[var(--primary)] text-white"
              : "border border-[var(--border)]"
          }`}
        >
          Archived
        </Link>
      </div>

      <div className="mt-4 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
        {!applications?.length && (
          <p className="p-6 text-sm text-[var(--muted)]">
            No {showArchived ? "archived " : ""}applications yet.
          </p>
        )}
        {applications?.map((application) => (
          <div
            key={application.id}
            className="grid gap-4 border-b border-[var(--border)] p-4 last:border-b-0 md:grid-cols-[1fr_180px_170px]"
          >
            <div>
              <p className="font-semibold">{application.job_title}</p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {application.company_name}
              </p>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Applied {application.application_date}
              </p>
            </div>

            {!showArchived ? (
              <form action={updateApplicationStatus}>
                <input type="hidden" name="id" value={application.id} />
                <select
                  name="status"
                  defaultValue={application.status}
                  className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 text-xs"
                  aria-label={`Status for ${application.job_title}`}
                >
                  {[
                    ["wishlist", "Wishlist"],
                    ["applied", "Applied"],
                    ["screening", "Screening"],
                    ["interview", "Interview"],
                    ["assessment", "Assessment"],
                    ["offer", "Offer"],
                    ["rejected", "Rejected"],
                  ].map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <button className="mt-2 h-8 rounded-[var(--radius-sm)] border border-[var(--border)] px-3 text-xs font-semibold hover:bg-[var(--surface-muted)]">
                  Update
                </button>
              </form>
            ) : (
              <span className="text-xs text-[var(--muted)]">Archived</span>
            )}

            <div className="flex items-center justify-end gap-2">
              {!showArchived ? (
                <form action={archiveApplication}>
                  <input type="hidden" name="id" value={application.id} />
                  <button className="h-9 rounded-lg border border-[var(--border)] px-3 text-xs font-semibold">
                    Archive
                  </button>
                </form>
              ) : (
                <form action={deleteApplication}>
                  <input type="hidden" name="id" value={application.id} />
                  <button className="h-9 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-600">
                    Delete
                  </button>
                </form>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
