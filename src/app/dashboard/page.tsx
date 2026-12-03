import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CircleCheck,
  Clock3,
  Plus,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const today = new Date();
  const todayIso = today.toISOString().slice(0, 10);
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString()
    .slice(0, 10);

  const [
    profileResult,
    totalResult,
    activeResult,
    interviewResult,
    offerResult,
    rejectedResult,
    monthResult,
    recentResult,
    followUpResult,
    interviewEventsResult,
    activityResult,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user?.id ?? "")
      .maybeSingle(),
    supabase
      .from("job_applications")
      .select("id", { count: "exact", head: true })
      .is("archived_at", null),
    supabase
      .from("job_applications")
      .select("id", { count: "exact", head: true })
      .not("status", "in", "(offer,rejected)")
      .is("archived_at", null),
    supabase
      .from("job_applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "interview")
      .is("archived_at", null),
    supabase
      .from("job_applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "offer")
      .is("archived_at", null),
    supabase
      .from("job_applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "rejected")
      .is("archived_at", null),
    supabase
      .from("job_applications")
      .select("id", { count: "exact", head: true })
      .gte("application_date", firstOfMonth)
      .is("archived_at", null),
    supabase
      .from("job_applications")
      .select("id, company_name, job_title, status, application_date")
      .is("archived_at", null)
      .order("application_date", { ascending: false })
      .limit(5),
    supabase
      .from("job_applications")
      .select("company_name, job_title, next_follow_up_date")
      .is("archived_at", null)
      .gte("next_follow_up_date", todayIso)
      .order("next_follow_up_date", { ascending: true })
      .limit(5),
    supabase
      .from("interviews")
      .select("id, title, scheduled_at")
      .gte("scheduled_at", new Date().toISOString())
      .in("status", ["scheduled"])
      .order("scheduled_at", { ascending: true })
      .limit(5),
    supabase
      .from("job_applications")
      .select("application_date")
      .is("archived_at", null)
      .gte(
        "application_date",
        new Date(today.getFullYear(), today.getMonth() - 5, 1)
          .toISOString()
          .slice(0, 10),
      ),
  ]);

  const total = totalResult.count ?? 0;
  const active = activeResult.count ?? 0;
  const interviews = interviewResult.count ?? 0;
  const offers = offerResult.count ?? 0;
  const rejected = rejectedResult.count ?? 0;
  const thisMonth = monthResult.count ?? 0;
  const activePercent = total ? `${((active / total) * 100).toFixed(1)}% of total` : "No active applications";
  const offerPercent = total ? `${((offers / total) * 100).toFixed(1)}% conversion` : "No applications";
  const rejectedPercent = total ? `${((rejected / total) * 100).toFixed(1)}% of total` : "No applications";
  const greetingName =
    profileResult.data?.full_name?.trim() ||
    user?.email?.split("@")[0] ||
    "there";
  const recentApplications = recentResult.data ?? [];
  const followUps = followUpResult.data ?? [];
  const interviewEvents = interviewEventsResult.data ?? [];
  const activityRows = activityResult.data ?? [];
  const activityCounts = Array.from({ length: 6 }, (_, index) => {
    const monthDate = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1);
    const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, "0")}`;
    return activityRows.filter((row) =>
      row.application_date?.startsWith(monthKey),
    ).length;
  });
  const activityMax = Math.max(...activityCounts, 1);

  const stats = [
    { label: "Total applications", value: String(total), delta: `${thisMonth} this month`, icon: BriefcaseBusiness, tone: "bg-[#eef0ff] text-[#5965f2]" },
    { label: "Active applications", value: String(active), delta: activePercent, icon: TrendingUp, tone: "bg-[#e7f7f1] text-[#2d9d77]" },
    { label: "Interviews", value: String(interviews), delta: "Current pipeline", icon: CalendarDays, tone: "bg-[#fff2df] text-[#c07a2e]" },
    { label: "Offers", value: String(offers), delta: offerPercent, icon: CircleCheck, tone: "bg-[#e9f4ff] text-[#397ac2]" },
    { label: "Rejected", value: String(rejected), delta: rejectedPercent, icon: XCircle, tone: "bg-[#fdecef] text-[#c65c67]" },
  ];

  return (
    <div className="mx-auto max-w-[1500px] p-4 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[var(--muted)]">
            {today.toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Welcome, {greetingName}
          </h1>
        </div>
        <Link href="/dashboard/applications/new" className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(89,101,242,.2)] hover:bg-[var(--primary-strong)]">
          <Plus size={16} /> <span className="hidden sm:inline">Add application</span>
        </Link>
      </div>

      <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article key={stat.label} className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-sm)]">
              <div className="flex items-start justify-between">
                <div className={`grid size-9 place-items-center rounded-lg ${stat.tone}`}><Icon size={17} /></div>
                <ArrowUpRight size={14} className="text-[var(--muted)]" />
              </div>
              <p className="mt-5 text-2xl font-semibold">{stat.value}</p>
              <p className="mt-1 text-xs font-medium">{stat.label}</p>
              <p className="mt-2 text-[11px] text-[var(--muted)]">{stat.delta}</p>
            </article>
          );
        })}
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_.65fr]">
        <article className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">Application activity</h2>
              <p className="mt-1 text-xs text-[var(--muted)]">Applications added over time</p>
            </div>
            <select aria-label="Chart period" className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-xs">
              <option>Last 6 months</option>
              <option>Last 12 months</option>
            </select>
          </div>
          <div className="mt-6 flex h-52 items-end gap-3 border-b border-l border-[var(--border)] px-4 pb-2">
            {activityCounts.map((count, index) => (
              <div key={index} className="flex h-full flex-1 items-end" title={`${count} applications`}>
                <div
                  className="w-full rounded-t-md bg-[var(--primary)] opacity-85"
                  style={{ height: `${Math.max((count / activityMax) * 100, count ? 8 : 2)}%` }}
                />
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <h2 className="text-sm font-semibold">Upcoming interviews</h2>
          <div className="mt-4 space-y-3">
            {interviewEvents.length === 0 && (
              <p className="rounded-lg border border-[var(--border)] p-4 text-xs text-[var(--muted)]">
                No upcoming interviews.
              </p>
            )}
            {interviewEvents.map((interview) => (
              <div key={interview.id} className="flex items-center gap-3 rounded-lg border border-[var(--border)] p-3">
                <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--surface-muted)] text-xs font-bold">
                  {interview.title?.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{interview.title}</p>
                </div>
                <div className="ml-auto text-right text-[10px] text-[var(--muted)]">
                  {interview.scheduled_at
                    ? new Date(interview.scheduled_at).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })
                    : "Time not set"}
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Upcoming follow-ups</h2>
            <button type="button" className="text-xs font-semibold text-[var(--primary)]">View all</button>
          </div>
          <div className="mt-4 divide-y divide-[var(--border)]">
            {followUps.length === 0 && (
              <p className="py-3 text-xs text-[var(--muted)]">No upcoming follow-ups.</p>
            )}
            {followUps.map((followUp) => (
              <div key={`${followUp.company_name}-${followUp.next_follow_up_date}`} className="flex items-center gap-3 py-3">
                <Clock3 size={15} className="text-[var(--muted)]" />
                <div>
                  <p className="text-xs font-semibold">Follow up: {followUp.job_title}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">{followUp.company_name}</p>
                </div>
                <p className="ml-auto text-[11px] text-[var(--muted)]">{followUp.next_follow_up_date}</p>
              </div>
            ))}
          </div>
        </article>
        <article className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Recent applications</h2><Users size={16} className="text-[var(--muted)]" /></div>
          <div className="mt-4 divide-y divide-[var(--border)]">
            {recentApplications.length === 0 && (
              <p className="py-3 text-xs text-[var(--muted)]">No applications yet.</p>
            )}
            {recentApplications.map((application) => (
              <div key={application.id} className="flex items-center gap-3 py-3">
                <div className="grid size-9 place-items-center rounded-lg bg-[var(--surface-muted)] text-xs font-bold">
                  {application.company_name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-semibold">{application.job_title}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">{application.company_name}</p>
                </div>
                <span className="ml-auto rounded-full bg-[#eef0ff] px-2.5 py-1 text-[10px] font-semibold text-[var(--primary)]">
                  {application.status}
                </span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
