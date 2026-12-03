"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft } from "lucide-react";
import { forgotPasswordAction, type AuthState } from "@/app/auth/actions";

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(forgotPasswordAction, {});
  return (
    <div className="w-full max-w-[380px]">
      <Link href="/auth/login" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-[var(--muted)]"><ArrowLeft size={14} /> Back to sign in</Link>
      <h1 className="text-3xl font-semibold tracking-tight">Reset your password</h1>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Enter your email and we’ll send you a secure reset link.</p>
      {state.error && <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <form action={action} className="mt-7 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold">Email</span>
          <input name="email" type="email" autoComplete="email" className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none focus:border-[var(--primary)]" />
          {state.fieldErrors?.email?.map((error) => <span key={error} className="mt-1 block text-xs text-red-600">{error}</span>)}
        </label>
        <button disabled={pending} className="h-11 w-full rounded-[var(--radius-md)] bg-[var(--primary)] text-sm font-semibold text-white shadow-[0_10px_24px_rgba(91,97,230,.18)] disabled:opacity-60">{pending ? "Sending..." : "Send reset link"}</button>
      </form>
    </div>
  );
}
