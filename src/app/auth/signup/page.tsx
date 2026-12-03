"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BriefcaseBusiness } from "lucide-react";
import { signupAction, type AuthState } from "@/app/auth/actions";

export default function SignupPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signupAction, {});
  return (
    <div className="w-full max-w-[380px]">
      <Link href="/" className="mb-8 flex items-center gap-2.5 font-semibold lg:hidden">
        <span className="grid size-9 place-items-center rounded-xl bg-[var(--primary)] text-white"><BriefcaseBusiness size={18} /></span>
        CareerFlow
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">Create your account</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Start organizing your career journey.</p>
      {state.error && <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <form action={action} className="mt-7 space-y-4">
        <Field label="Full name" name="name" type="text" autoComplete="name" errors={state.fieldErrors?.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" errors={state.fieldErrors?.email} />
        <Field label="Password" name="password" type="password" autoComplete="new-password" errors={state.fieldErrors?.password} />
        <Field label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" errors={state.fieldErrors?.confirmPassword} />
        <button disabled={pending} className="h-11 w-full rounded-[var(--radius-md)] bg-[var(--primary)] text-sm font-semibold text-white shadow-[0_10px_24px_rgba(91,97,230,.18)] hover:bg-[var(--primary-strong)] disabled:opacity-60">
          {pending ? "Creating account..." : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        Already have an account? <Link href="/auth/login" className="font-semibold text-[var(--primary)]">Sign in</Link>
      </p>
    </div>
  );
}

function Field({ label, name, type, autoComplete, errors }: { label: string; name: string; type: string; autoComplete: string; errors?: string[] }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold">{label}</span>
      <input name={name} type={type} autoComplete={autoComplete} className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none focus:border-[var(--primary)]" />
      {errors?.map((error) => <span key={error} className="mt-1 block text-xs text-red-600">{error}</span>)}
    </label>
  );
}
