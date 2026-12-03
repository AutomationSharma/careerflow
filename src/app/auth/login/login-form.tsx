"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type AuthState } from "@/app/auth/actions";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    loginAction,
    {},
  );

  return (
    <>
      {state.error && (
        <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <form action={action} className="mt-7 space-y-4">
        <input type="hidden" name="next" value={nextPath} />
        <Field label="Email" name="email" type="email" autoComplete="email" errors={state.fieldErrors?.email} />
        <Field label="Password" name="password" type="password" autoComplete="current-password" errors={state.fieldErrors?.password} />
        <div className="flex justify-end">
          <Link href="/auth/forgot-password" className="text-xs font-semibold text-[var(--primary)]">Forgot password?</Link>
        </div>
        <button disabled={pending} className="h-11 w-full rounded-[var(--radius-md)] bg-[var(--primary)] text-sm font-semibold text-white shadow-[0_10px_24px_rgba(91,97,230,.18)] hover:bg-[var(--primary-strong)] disabled:opacity-60">
          {pending ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </>
  );
}

function Field({
  label,
  name,
  type,
  autoComplete,
  errors,
}: {
  label: string;
  name: string;
  type: string;
  autoComplete: string;
  errors?: string[];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold">{label}</span>
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none focus:border-[var(--primary)]"
      />
      {errors?.map((error) => (
        <span key={error} className="mt-1 block text-xs text-red-600">{error}</span>
      ))}
    </label>
  );
}
