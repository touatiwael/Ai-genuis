import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import type { Role } from "@/lib/auth";

export const checkAuthStatusFn = createServerFn({ method: "GET" }).handler(async () => {
  const { createSupabaseServerClient } = await import("@/integrations/supabase/server");
  const { getEffectiveRole } = await import("@/integrations/supabase/auth-middleware");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { isAuthenticated: false as const };
  }

  const userId = user.id;
  const role = (await getEffectiveRole(userId)) as Role;

  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("blocked_at")
    .eq("id", userId)
    .single();

  return {
    isAuthenticated: true as const,
    userId,
    role,
    isBlocked: !!profile?.blocked_at,
  };
});

/**
 * Create a `beforeLoad` function that:
 * 1. Checks for a valid session via server function (redirects to /signin if none)
 * 2. Checks the user's role matches `requiredRole` (redirects to / if wrong)
 * 3. Checks the user is not blocked (redirects to /blocked if so)
 */
export function createAuthGuard(requiredRole: Role) {
  return async () => {
    const status = await checkAuthStatusFn();

    if (!status.isAuthenticated) {
      throw redirect({ to: "/signin" });
    }

    if (status.isBlocked) {
      throw redirect({ to: "/blocked" });
    }

    if (status.role !== requiredRole) {
      throw redirect({ to: "/" });
    }

    return { userId: status.userId, role: requiredRole };
  };
}
