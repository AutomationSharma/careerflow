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

const stats = [
  { label: "Total applications", value: "24", delta: "+4 this month", icon: BriefcaseBusiness, tone: "bg-[#eef0ff] text-[#5965f2]" },
  { label: "Active applications", value: "16", delta: "66.7% of total", icon: TrendingUp, tone: "bg-[#e7f7f1] text-[#2d9d77]" },
  { label: "Interviews", value: "8", delta: "3 this week", icon: CalendarDays, tone: "bg-[#fff2df] text-[#c07a2e]" },
  { label: "Offers", value: "3", delta: "12.5% conversion", icon: CircleCheck, tone: "bg-[#e9f4ff] text-[#397ac2]" },
  { label: "Rejected", value: "5", delta: "20.8% of total", icon: XCircle, tone: "bg-[#fdecef] text-[#c65c67]" },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-[1500px] p-4 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-[var(--muted)]">Monday, November 28</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Good morning, Alex</h1>
        </div>
        <Link href="/dashboard/applications/new" className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(89,101,242,.2)] hover:bg-[var(--primary-strong)]">
          <Plus size={16} /> <span className="hidden sm:inline">Add application</span>
        </Link>
      </div>

      <section className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article key={stat.label} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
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
        <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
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
            {[42, 58, 48, 72, 64, 88, 76, 92, 68, 84, 78, 96].map((height, index) => (
              <div key={index} className="flex h-full flex-1 items-end">
                <div className="w-full rounded-t-md bg-[var(--primary)] opacity-85" style={{ height: `${height}%` }} />
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-semibold">Upcoming interviews</h2>
          <div className="mt-4 space-y-3">
            {[
              ["S", "Product Designer", "Spotify", "Tomorrow · 10:00 AM"],
              ["N", "Senior UX Designer", "Notion", "Dec 1 · 2:30 PM"],
            ].map(([initial, role, company, time]) => (
              <div key={role} className="flex items-center gap-3 rounded-lg border border-[var(--border)] p-3">
                <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--surface-muted)] text-xs font-bold">{initial}</div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{role}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">{company}</p>
                </div>
                <div className="ml-auto text-right text-[10px] text-[var(--muted)]">{time}</div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Upcoming follow-ups</h2>
            <button type="button" className="text-xs font-semibold text-[var(--primary)]">View all</button>
          </div>
          <div className="mt-4 divide-y divide-[var(--border)]">
            {[
              ["Linear", "Send portfolio follow-up", "Nov 29"],
              ["Figma", "Check on application", "Dec 2"],
            ].map(([company, task, date]) => (
              <div key={task} className="flex items-center gap-3 py-3">
                <Clock3 size={15} className="text-[var(--muted)]" />
                <div><p className="text-xs font-semibold">{task}</p><p className="mt-0.5 text-[11px] text-[var(--muted)]">{company}</p></div>
                <p className="ml-auto text-[11px] text-[var(--muted)]">{date}</p>
              </div>
            ))}
          </div>
        </article>
        <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Recent applications</h2><Users size={16} className="text-[var(--muted)]" /></div>
          <div className="mt-4 divide-y divide-[var(--border)]">
            {[
              ["L", "Linear", "Staff Product Designer", "Interview"],
              ["F", "Figma", "Design Systems Lead", "Applied"],
              ["S", "Spotify", "Senior UX Designer", "Screening"],
            ].map(([initial, company, role, status]) => (
              <div key={company} className="flex items-center gap-3 py-3">
                <div className="grid size-9 place-items-center rounded-lg bg-[var(--surface-muted)] text-xs font-bold">{initial}</div>
                <div><p className="text-xs font-semibold">{role}</p><p className="mt-0.5 text-[11px] text-[var(--muted)]">{company}</p></div>
                <span className="ml-auto rounded-full bg-[#eef0ff] px-2.5 py-1 text-[10px] font-semibold text-[var(--primary)]">{status}</span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
}
