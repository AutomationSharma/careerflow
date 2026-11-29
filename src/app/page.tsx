import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  Kanban,
  Sparkles,
} from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden">
      <nav className="mx-auto flex h-20 max-w-[1180px] items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-semibold">
          <span className="grid size-9 place-items-center rounded-xl bg-[#5965f2] text-white shadow-[0_8px_24px_rgba(89,101,242,.28)]">
            <BriefcaseBusiness size={18} strokeWidth={2.2} />
          </span>
          CareerFlow
        </Link>
        <Link
          href="/dashboard"
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold shadow-sm hover:-translate-y-0.5"
        >
          View dashboard
        </Link>
      </nav>

      <section className="mx-auto grid min-h-[calc(100vh-80px)] max-w-[1180px] items-center gap-12 px-5 py-12 lg:grid-cols-[.92fr_1.08fr] lg:px-8">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] shadow-sm">
            <Sparkles size={14} className="text-[var(--primary)]" />
            Your career search, in one place
          </div>
          <h1 className="max-w-xl text-5xl font-semibold leading-[1.05] tracking-[-0.045em] sm:text-6xl">
            Your career journey,{" "}
            <span className="text-[var(--primary)]">organized.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-[var(--muted)]">
            Track applications, prepare for interviews, and follow up at the
            right time—with a calm workspace built for focus.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(89,101,242,.25)] hover:bg-[var(--primary-strong)]"
            >
              Open your workspace <ArrowRight size={17} />
            </Link>
            <a
              href="#features"
              className="inline-flex h-12 items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-semibold hover:-translate-y-0.5"
            >
              Explore features
            </a>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-10 rounded-full bg-[var(--primary)] opacity-[0.07] blur-3xl" />
          <div className="relative overflow-hidden rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-3 shadow-[0_24px_70px_rgba(30,41,59,.14)]">
            <div className="rounded-[18px] border border-[var(--border)] bg-[var(--background)] p-4 sm:p-5">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[var(--muted)]">Overview</p>
                  <p className="mt-1 text-lg font-semibold">Good morning, Alex</p>
                </div>
                <div className="grid size-9 place-items-center rounded-full bg-[#f1a56b] text-xs font-bold text-white">
                  AS
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {[
                  ["24", "Applications"],
                  ["8", "Interviews"],
                  ["3", "Offers"],
                ].map(([value, label]) => (
                  <div key={label} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                    <p className="text-xl font-semibold">{value}</p>
                    <p className="mt-1 text-[10px] text-[var(--muted)] sm:text-xs">{label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-[1.25fr_.75fr]">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">Application activity</p>
                    <BarChart3 size={16} className="text-[var(--primary)]" />
                  </div>
                  <div className="mt-5 flex h-28 items-end gap-2">
                    {[35, 48, 42, 68, 57, 82, 72].map((height, index) => (
                      <div key={index} className="flex flex-1 items-end rounded-t-md bg-[#e8eafd]">
                        <div className="w-full rounded-t-md bg-[var(--primary)]" style={{ height: `${height}%` }} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <p className="text-sm font-semibold">Upcoming</p>
                  <div className="mt-4 space-y-3">
                    {["Design interview", "Follow up"].map((item, index) => (
                      <div key={item} className="flex items-start gap-2">
                        <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-[#eef0ff] text-[var(--primary)]">
                          {index === 0 ? <CalendarDays size={13} /> : <Check size={13} />}
                        </span>
                        <div>
                          <p className="text-xs font-semibold">{item}</p>
                          <p className="mt-0.5 text-[10px] text-[var(--muted)]">
                            {index === 0 ? "Tomorrow, 10:00 AM" : "Fri, Nov 28"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-[1180px] gap-4 px-5 py-10 sm:grid-cols-3 lg:px-8">
          {[
            [Kanban, "Application pipeline", "Move every opportunity through a clear, visual workflow."],
            [CalendarDays, "Never miss a moment", "Keep interviews, follow-ups, and deadlines in view."],
            [BarChart3, "Learn what works", "Turn application activity into actionable insights."],
          ].map(([Icon, title, text]) => {
            const FeatureIcon = Icon as typeof BarChart3;
            return (
              <div key={String(title)} className="rounded-2xl p-5">
                <div className="grid size-10 place-items-center rounded-xl bg-[#eef0ff] text-[var(--primary)]">
                  <FeatureIcon size={19} />
                </div>
                <h2 className="mt-4 font-semibold">{String(title)}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{String(text)}</p>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
