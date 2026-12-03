import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bookmark,
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronRight,
  CircleCheck,
  ClipboardCheck,
  Clock3,
  FileText,
  Kanban,
  ListTodo,
  Send,
  Sparkles,
} from "lucide-react";

const journeyStages = [
  { name: "Saved", detail: "Wishlist", icon: Bookmark },
  { name: "Applied", detail: "Application", icon: Send },
  { name: "Interview", detail: "Preparation", icon: ClipboardCheck },
  { name: "Follow-up", detail: "Tasks & timing", icon: Clock3 },
  { name: "Offer", detail: "Next chapter", icon: CircleCheck },
];

const journeyTools = [
  { name: "Applications", icon: BriefcaseBusiness, position: "top-left" },
  { name: "Companies", icon: Building2, position: "top-right" },
  { name: "Interviews", icon: ClipboardCheck, position: "top-center" },
  { name: "Calendar", icon: CalendarDays, position: "bottom-left" },
  { name: "Resumes", icon: FileText, position: "bottom-center" },
  { name: "Tasks", icon: ListTodo, position: "bottom-right" },
];

export default function Home() {
  return (
    <main className="landing-shell min-h-screen overflow-hidden">
      <nav className="landing-nav mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 lg:px-8">
        <Link href="/" className="flex items-center gap-3 font-semibold tracking-tight">
          <span className="grid size-10 place-items-center rounded-[14px] bg-[var(--primary)] text-white shadow-[0_8px_24px_color-mix(in_srgb,var(--primary)_30%,transparent)]">
            <BriefcaseBusiness size={19} strokeWidth={2.2} />
          </span>
          <span className="text-[17px]">CareerFlow</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/auth/login"
            className="hidden rounded-xl px-4 py-2.5 text-sm font-semibold text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--foreground)] sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            href="/auth/signup"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--foreground)] px-4 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(27,27,49,.16)] hover:-translate-y-0.5"
          >
            Get started <ArrowRight size={15} />
          </Link>
        </div>
      </nav>

      <section className="landing-hero mx-auto grid max-w-[1240px] items-center gap-12 px-5 pb-20 pt-10 sm:pt-14 lg:min-h-[690px] lg:grid-cols-[.88fr_1.12fr] lg:gap-10 lg:px-8 lg:pb-24 lg:pt-8">
        <div className="landing-copy relative z-10 max-w-[560px]">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[var(--primary)]/15 bg-white/75 px-3.5 py-2 text-xs font-semibold tracking-wide text-[var(--primary)] shadow-sm backdrop-blur">
            <Sparkles size={14} />
            A calmer way to job search
          </div>
          <h1 className="max-w-[620px] text-[clamp(3.25rem,7vw,5.8rem)] font-semibold leading-[.99] tracking-[-.075em]">
            Make your next move{" "}
            <span className="landing-highlight">your best one.</span>
          </h1>
          <p className="mt-7 max-w-[480px] text-base leading-7 text-[var(--muted)] sm:text-lg sm:leading-8">
            One thoughtful workspace for every application, conversation, and
            opportunity on the way to your next role.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/auth/signup"
              className="inline-flex h-12 items-center gap-2 rounded-[14px] bg-[var(--primary)] px-5 text-sm font-semibold text-white shadow-[0_12px_26px_color-mix(in_srgb,var(--primary)_28%,transparent)] hover:-translate-y-0.5 hover:bg-[var(--primary-strong)]"
            >
              Build your workspace <ArrowRight size={17} />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center gap-2 rounded-[14px] border border-[var(--border)] bg-white/70 px-5 text-sm font-semibold hover:border-[var(--primary)]/35 hover:bg-white"
            >
              Explore dashboard <ChevronRight size={16} />
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-[var(--success)]" /> Applications in one view</span>
            <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-[var(--success)]" /> Interviews and follow-ups</span>
          </div>
        </div>

        <div className="journey-map-wrap relative mx-auto w-full max-w-[640px] lg:ml-auto">
          <div className="journey-map-heading">
            <span className="journey-map-kicker"><span /> YOUR CAREER, IN MOTION</span>
            <h2>Every step has a place.</h2>
            <p>One connected path from first find to next chapter.</p>
          </div>
          <div className="journey-map-scene" role="img" aria-label="Career journey from saved role to offer, with applications, companies, interviews, calendar, resumes, and tasks">
            <svg className="journey-route" viewBox="0 0 720 360" preserveAspectRatio="none" aria-hidden="true">
              <path className="journey-route-shadow" d="M56 194 C116 194 145 112 207 112 S300 194 360 194 S455 112 513 112 S605 194 664 194" />
              <path className="journey-route-line" d="M56 194 C116 194 145 112 207 112 S300 194 360 194 S455 112 513 112 S605 194 664 194" />
              <path className="journey-route-glow" d="M56 194 C116 194 145 112 207 112 S300 194 360 194 S455 112 513 112 S605 194 664 194" />
            </svg>
            <ol className="journey-stages">
              {journeyStages.map((stage, index) => {
                const StageIcon = stage.icon;
                return (
                  <li className={`journey-stage journey-stage-${index + 1}`} key={stage.name}>
                    <span className="journey-stage-icon"><StageIcon size={19} strokeWidth={1.8} /></span>
                    <span className="journey-stage-name">{stage.name}</span>
                    <span className="journey-stage-detail">{stage.detail}</span>
                  </li>
                );
              })}
            </ol>
            {journeyTools.map((tool) => {
              const ToolIcon = tool.icon;
              return (
                <span className={`journey-tool journey-tool-${tool.position}`} key={tool.name}>
                  <ToolIcon size={14} strokeWidth={1.9} />
                  {tool.name}
                </span>
              );
            })}
          </div>
          <div className="journey-tools-mobile" aria-label="CareerFlow tools">
            {journeyTools.map((tool) => {
              const ToolIcon = tool.icon;
              return (
                <span className="journey-tool-mobile" key={tool.name}>
                  <ToolIcon size={14} strokeWidth={1.9} />
                  {tool.name}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      <section id="features" className="landing-features border-t border-[var(--border)]/80">
        <div className="mx-auto max-w-[1240px] px-5 py-14 lg:px-8 lg:py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.18em] text-[var(--primary)]">Everything in rhythm</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-.04em] sm:text-3xl">Less juggling. More forward motion.</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-[var(--muted)]">A connected toolkit that keeps the moving parts of your search clear and close at hand.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {[
              [Kanban, "A clear pipeline", "Keep every role moving from saved to interview to offer.", "01"],
              [CalendarDays, "A better sense of timing", "See interviews, follow-ups, and deadlines alongside your work.", "02"],
              [BarChart3, "Progress you can see", "Understand your activity and keep momentum through the search.", "03"],
            ].map(([Icon, title, text, number]) => {
              const FeatureIcon = Icon as typeof BarChart3;
              return (
                <article key={String(title)} className="landing-feature-card">
                  <div className="flex items-center justify-between">
                    <span className="grid size-11 place-items-center rounded-[14px] bg-[#eeebff] text-[var(--primary)]"><FeatureIcon size={19} /></span>
                    <span className="text-xs font-semibold tracking-widest text-[var(--muted)]/55">{String(number)}</span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold">{String(title)}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{String(text)}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
