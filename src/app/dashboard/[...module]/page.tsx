import Link from "next/link";
import { ArrowLeft, Construction } from "lucide-react";

export const instant = false;

export default async function ModulePage({
  params,
}: {
  params: Promise<{ module: string[] }>;
}) {
  const { module } = await params;
  const title = module
    .map((segment) => segment.replaceAll("-", " "))
    .join(" ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-[1500px] items-center justify-center p-6">
      <div className="max-w-md text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#eef0ff] text-[var(--primary)]">
          <Construction size={21} />
        </div>
        <h1 className="mt-5 text-2xl font-semibold">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          This module is prepared in the application architecture and will be
          implemented in the next build phase.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold"
        >
          <ArrowLeft size={15} /> Back to dashboard
        </Link>
      </div>
    </div>
  );
}
