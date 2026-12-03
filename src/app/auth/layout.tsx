import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen bg-[var(--background)] lg:grid-cols-[1fr_480px]">
      <section className="relative hidden overflow-hidden items-center justify-center bg-[var(--sidebar)] p-12 lg:flex">
        <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_20%_20%,rgba(111,118,238,.35),transparent_25%),radial-gradient(circle_at_80%_75%,rgba(111,118,238,.16),transparent_22%)]" />
        <div className="relative max-w-md">
          <Link href="/" className="flex items-center gap-2.5 font-semibold text-white">
            <span className="grid size-9 place-items-center rounded-xl bg-[var(--primary)]">
              <BriefcaseBusiness size={18} />
            </span>
            CareerFlow
          </Link>
          <blockquote className="mt-16 text-4xl font-semibold leading-[1.12] tracking-[-0.035em] text-white">
            Stay focused on the opportunities that move your career forward.
          </blockquote>
        </div>
      </section>
      <section className="flex items-center justify-center bg-[var(--surface)] px-5 py-10 shadow-[-20px_0_60px_rgba(16,24,40,.05)]">
        {children}
      </section>
    </main>
  );
}
