import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen bg-[var(--background)] lg:grid-cols-[1fr_440px]">
      <section className="hidden items-center justify-center bg-[var(--sidebar)] p-12 lg:flex">
        <div className="max-w-md">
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
      <section className="flex items-center justify-center px-5 py-10">
        {children}
      </section>
    </main>
  );
}
