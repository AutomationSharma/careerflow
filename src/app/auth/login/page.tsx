import Link from "next/link";
import { BriefcaseBusiness } from "lucide-react";
import { LoginForm } from "@/app/auth/login/login-form";

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="w-full max-w-[380px]">
      <Link href="/" className="mb-10 flex items-center gap-2.5 font-semibold lg:hidden">
        <span className="grid size-9 place-items-center rounded-xl bg-[var(--primary)] text-white">
          <BriefcaseBusiness size={18} />
        </span>
        CareerFlow
      </Link>
      <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">Sign in to continue to CareerFlow.</p>
      {params.error && (
        <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {params.error.replaceAll("+", " ")}
        </p>
      )}
      <LoginForm nextPath={params.next ?? "/dashboard"} />
      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        New to CareerFlow?{" "}
        <Link href="/auth/signup" className="font-semibold text-[var(--primary)]">Create an account</Link>
      </p>
    </div>
  );
}
