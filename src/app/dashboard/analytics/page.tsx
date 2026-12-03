import { Panel } from "../_components";
import { requireUser } from "@/lib/supabase/require-user";

export const instant = false;

const statuses = [
  ["wishlist", "Wishlist"],
  ["applied", "Applied"],
  ["screening", "Screening"],
  ["interview", "Interview"],
  ["assessment", "Assessment"],
  ["offer", "Offer"],
  ["rejected", "Rejected"],
] as const;

export default async function AnalyticsPage() {
  const { supabase } = await requireUser();
  const [{ data: applications, error: applicationsError }, { data: interviews, error: interviewsError }, { data: tasks, error: tasksError }] =
    await Promise.all([
      supabase
        .from("job_applications")
        .select("id, status, application_date, archived_at")
        .order("application_date"),
      supabase.from("interviews").select("id, status"),
      supabase.from("tasks").select("id, completed"),
    ]);
  if (applicationsError || interviewsError || tasksError) {
    const error = applicationsError ?? interviewsError ?? tasksError;
    console.error("Failed to load analytics:", error?.message);
    throw new Error("Could not load analytics.");
  }

  const records = applications ?? [];
  const active = records.filter((application) => !application.archived_at);
  const byStatus = new Map<string, number>();
  for (const application of active) {
    byStatus.set(application.status, (byStatus.get(application.status) ?? 0) + 1);
  }
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1));
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    return {
      key,
      label: date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
      count: records.filter((application) => application.application_date?.slice(0, 7) === key).length,
    };
  });
  const maxMonthly = Math.max(1, ...months.map((month) => month.count));
  const offers = byStatus.get("offer") ?? 0;
  const interviewsScheduled = (interviews ?? []).filter((item) => item.status === "scheduled").length;
  const completedTasks = (tasks ?? []).filter((task) => task.completed).length;
  const totalTasks = tasks?.length ?? 0;
  const conversionRate = active.length ? Math.round((offers / active.length) * 100) : 0;
  const cards = [
    { label: "Active applications", value: active.length, detail: `${records.length - active.length} archived` },
    { label: "Offers", value: offers, detail: `${conversionRate}% of active applications` },
    { label: "Scheduled interviews", value: interviewsScheduled, detail: `${interviews?.length ?? 0} total interviews` },
    { label: "Tasks completed", value: `${completedTasks}/${totalTasks}`, detail: totalTasks ? `${Math.round((completedTasks / totalTasks) * 100)}% complete` : "No tasks created yet" },
  ];

  return (
    <div className="mx-auto max-w-[1300px] space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          A live overview of your applications, interviews, and follow-through.
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
            <p className="text-sm text-[var(--muted)]">{card.label}</p>
            <p className="mt-3 text-3xl font-semibold">{card.value}</p>
            <p className="mt-2 text-xs text-[var(--muted)]">{card.detail}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Applications over time" description="Application date, last six months.">
          <div className="flex h-56 items-end gap-3 border-b border-[var(--border)] pb-2">
            {months.map((month) => (
              <div key={month.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-semibold">{month.count}</span>
                <div
                  role="img"
                  aria-label={`${month.count} applications in ${month.label}`}
                  className="w-full max-w-12 rounded-t-md bg-[var(--primary)]"
                  style={{ height: `${Math.max(month.count ? 8 : 2, (month.count / maxMonthly) * 68)}%` }}
                />
                <span className="text-xs text-[var(--muted)]">{month.label}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Pipeline by status" description="Current active applications.">
          <div className="space-y-4">
            {statuses.map(([value, label]) => {
              const count = byStatus.get(value) ?? 0;
              const percent = active.length ? (count / active.length) * 100 : 0;
              return (
                <div key={value}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span>{label}</span>
                    <span className="font-semibold">{count}</span>
                  </div>
                  <div
                    className="h-2 overflow-hidden rounded-full bg-[var(--background)]"
                    role="progressbar"
                    aria-label={`${label} applications`}
                    aria-valuenow={count}
                    aria-valuemin={0}
                    aria-valuemax={active.length}
                  >
                    <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
      <p className="text-xs text-[var(--muted)]">
        Analytics are calculated from your own application records; pipeline conversion reflects current status, not historical status changes.
      </p>
    </div>
  );
}
