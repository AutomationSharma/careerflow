import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: Parameters<typeof updateSession>[0]) {
  return updateSession(request);
}

export const config = {
  matcher: ["/dashboard/:path*", "/auth/:path*"],
};
