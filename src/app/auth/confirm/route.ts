import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const allowedNextPaths = new Set([
  "/dashboard",
  "/auth/reset-password",
]);

export async function GET(request: Request) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const requestedNext = url.searchParams.get("next");
  const next = requestedNext && allowedNextPaths.has(requestedNext)
    ? requestedNext
    : type === "recovery"
      ? "/auth/reset-password"
      : "/dashboard";

  if (!tokenHash || (type !== "email" && type !== "recovery")) {
    return NextResponse.redirect(
      new URL("/auth/login?error=confirmation", url.origin),
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type,
  });

  if (error) {
    const errorPath =
      type === "recovery"
        ? "/auth/forgot-password?error=link"
        : "/auth/login?error=confirmation";
    return NextResponse.redirect(new URL(errorPath, url.origin));
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
