import Link from "next/link";
import { MailCheck } from "lucide-react";

export default function CheckEmailPage() {
  return (
    <div className="w-full max-w-[380px] text-center">
      <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#eef0ff] text-[var(--primary)]"><MailCheck size={22} /></div>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight">Check your email</h1>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
        Follow the secure link in your inbox to continue.
      </p>
      <Link href="/auth/login" className="mt-7 inline-flex h-10 items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold">
        Return to sign in
      </Link>
    </div>
  );
}
