import { createMiddleware } from "@tanstack/react-start";
import type { User } from "@supabase/supabase-js";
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

/**
 * Ensure `user` has a row in `auth.users` of the project this server talks to.
 *
 * Why this exists: in environments where the Vercel-side Supabase project
 * differs from the project the user originally signed up in (or where the
 * row was wiped), `supabase.auth.getUser()` may return a user whose id is
 * not present locally. Foreign keys like `tutor_threads.user_id` then reject
 * the insert with a 23503 FK violation. We re-create the user via the
 * service_role admin API to keep the data plane consistent.
 */
async function ensureUserRowExists(user: User): Promise<void> {
  const { data: existing, error: lookupError } =
    await supabaseAdmin.auth.admin.getUserById(user.id);

  if (lookupError && lookupError.message.toLowerCase().includes("not found")) {
    // Fall through to create.
  } else if (existing?.user) {
    return;
  } else if (lookupError) {
    console.warn(
      "[auth] could not verify auth.users row, attempting to create:",
      lookupError.message,
    );
  }

  const { error: createError } = await supabaseAdmin.auth.admin.createUser({
    id: user.id,
    email: user.email,
    email_confirm: true,
    user_metadata: user.user_metadata ?? {},
    app_metadata: user.app_metadata ?? {},
  });

  if (createError && !createError.message.toLowerCase().includes("already")) {
    throw new Error(
      `Failed to provision auth user ${user.id}: ${createError.message}`,
    );
  }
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

    await ensureUserRowExists(user);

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
