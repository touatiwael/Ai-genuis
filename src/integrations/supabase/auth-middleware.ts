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
  // Log the project we're talking to so misconfigured Vercel env vars show up
  // immediately in the function logs.
  const projectHint = (process.env.SUPABASE_URL ?? "").replace(
    /^https?:\/\//,
    "",
  );
  console.log(
    `[auth] ensureUserRowExists start userId=${user.id} project=${projectHint}`,
  );

  // 1. Look up the user in auth.users via the admin API.
  let lookupError: { message: string } | null = null;
  let existingUser: User | null = null;
  try {
    const result = await supabaseAdmin.auth.admin.getUserById(user.id);
    existingUser = result.data?.user ?? null;
    lookupError = result.error;
  } catch (err) {
    lookupError = { message: err instanceof Error ? err.message : String(err) };
  }

  if (existingUser) {
    console.log(`[auth] user ${user.id} already in auth.users, skip`);
    return;
  }

  if (lookupError) {
    console.warn(`[auth] getUserById returned error: ${lookupError.message}`);
  } else {
    console.warn(`[auth] getUserById returned no user, attempting create`);
  }

  // 2. Recreate the user. We deliberately set the same id so foreign keys
  //    that already reference it stay satisfied on the next insert.
  const { data: created, error: createError } =
    await supabaseAdmin.auth.admin.createUser({
      id: user.id,
      email: user.email ?? undefined,
      email_confirm: true,
      user_metadata: user.user_metadata ?? {},
      app_metadata: user.app_metadata ?? {},
    });

  if (createError) {
    const msg = createError.message.toLowerCase();
    // Treat "already exists" as success: another concurrent request may have
    // just provisioned the row.
    if (msg.includes("already") || msg.includes("duplicate")) {
      console.log(`[auth] user ${user.id} already exists (race), skip`);
      return;
    }
    console.error(
      `[auth] createUser failed for ${user.id} (project=${projectHint}): ${createError.message}`,
    );
    throw new Error(
      `Failed to provision auth user ${user.id} on project ${projectHint}: ${createError.message}. ` +
        `This usually means SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY on Vercel point to a ` +
        `different Supabase project than the one the user signed up in.`,
    );
  }

  console.log(
    `[auth] created auth user ${user.id} (returned id=${created?.user?.id ?? "n/a"})`,
  );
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

    console.log(`[auth] requireSupabaseAuth userId=${user.id} email=${user.email}`);

    try {
      await ensureUserRowExists(user);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[auth] ensureUserRowExists threw: ${message}`);
      throw err;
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
