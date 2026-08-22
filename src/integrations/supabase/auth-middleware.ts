import { createMiddleware } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { createSupabaseServerClient } from "@/integrations/supabase/server";
import type { AppRole } from "@/integrations/supabase/scoped.server";

const ROLE_PRECEDENCE: AppRole[] = ["admin", "teacher", "student"];

export async function getEffectiveRole(userId: string): Promise<AppRole> {
  const { data } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", userId);

  const roles = (data ?? []).map((r: { role: string }) => r.role as AppRole);
  for (const candidate of ROLE_PRECEDENCE) {
    if (roles.includes(candidate)) return candidate;
  }
  return "student";
}

export const requireSupabaseAuth = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const supabase = createSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      throw new Error("Unauthorized");
    }

    const userId = user.id;
    const role = await getEffectiveRole(userId);

    return await next({
      context: {
        userId, // The Supabase UUID
        role,
        supabase: supabaseAdmin, // Escape hatch for cross-user / admin operations
      },
    });
  },
);

export const requireRole = (allowedRoles: string[]) => {
  return createMiddleware({ type: "function" })
    .middleware([requireSupabaseAuth])
    .server(async ({ next, context }) => {
      const { role } = context;
      if (!allowedRoles.includes(role as string)) {
        throw new Error("Forbidden: insufficient permissions");
      }
      return await next({ context });
    });
};
