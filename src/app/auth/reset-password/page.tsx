"use client";

import { useActionState } from "react";
import { resetPasswordAction, type AuthState } from "@/app/auth/actions";

export default function ResetPasswordPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(resetPasswordAction, {});
  return (
    <div className="w-full max-w-[380px]">
      <h1 className="text-3xl font-semibold tracking-tight">Choose a new password</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Use at least 8 characters with a letter and number.</p>
      {state.error && <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      <form action={action} className="mt-7 space-y-4">
        {[
          ["Password", "password", "new-password"],
          ["Confirm password", "confirmPassword", "new-password"],
        ].map(([label, name, autocomplete]) => (
          <label key={name} className="block">
            <span className="mb-1.5 block text-xs font-semibold">{label}</span>
            <input name={name} type="password" autoComplete={autocomplete} className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none focus:border-[var(--primary)]" />
            {state.fieldErrors?.[name]?.map((error) => <span key={error} className="mt-1 block text-xs text-red-600">{error}</span>)}
          </label>
        ))}
        <button disabled={pending} className="h-11 w-full rounded-[var(--radius-md)] bg-[var(--primary)] text-sm font-semibold text-white shadow-[0_10px_24px_rgba(91,97,230,.18)] disabled:opacity-60">{pending ? "Updating..." : "Update password"}</button>
      </form>
    </div>
  );
}
