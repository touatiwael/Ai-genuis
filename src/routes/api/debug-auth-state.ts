// Self-diagnosing auth endpoint. Hit it from a logged-in browser session to
// see exactly which Supabase project Vercel is talking to, whether your
// auth.users row exists, and what the server thinks your user_id is.
//
// Why this exists: when the Vercel-side Supabase env vars point to a
// different project than the one the user signed up in, the FK violation
// on tutor_threads.user_id becomes a guessing game. This endpoint turns it
// into a single fetch you can read in the browser DevTools network tab.
import { createFileRoute } from "@tanstack/react-router";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { createSupabaseServerClient } from "@/integrations/supabase/server";

export const Route = createFileRoute("/api/debug-auth-state")({
  server: {
    handlers: {
      GET: async () => {
        const projectUrl = process.env.SUPABASE_URL ?? "";
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
        const projectHint = projectUrl.replace(/^https?:\/\//, "");
        const projectKeyPrefix = serviceKey.slice(0, 14) + "...";

        const supabase = createSupabaseServerClient();
        const {
          data: { user },
          error: getUserError,
        } = await supabase.auth.getUser();

        const result: Record<string, unknown> = {
          serverTime: new Date().toISOString(),
          supabaseUrl: projectHint,
          supabaseServiceKeyPrefix: projectKeyPrefix,
          getUser: {
            ok: !getUserError && !!user,
            error: getUserError?.message ?? null,
            userId: user?.id ?? null,
            email: user?.email ?? null,
            aud: user?.aud ?? null,
            role: user?.role ?? null,
            appMetadata: user?.app_metadata ?? null,
          },
        };

        if (user) {
          // Probe auth.users for the row. Use the admin client so we get past RLS.
          const { data: found, error: lookupError } =
            await supabaseAdmin.auth.admin.getUserById(user.id);
          result.authUserExists = !!found?.user;
          result.authUserLookupError = lookupError?.message ?? null;
          if (found?.user) {
            result.authUserRecord = {
              id: found.user.id,
              email: found.user.email,
              createdAt: found.user.created_at,
              lastSignInAt: found.user.last_sign_in_at,
            };
          }

          // Also probe a few derived rows so we can see if the user is
          // missing from any other table the app assumes exists.
          const { count: rolesCount } = await supabaseAdmin
            .from("user_roles")
            .select("user_id", { count: "exact", head: true })
            .eq("user_id", user.id);
          result.userRolesCount = rolesCount ?? 0;
        }

        return Response.json(result, {
          status: getUserError || !user ? 401 : 200,
        });
      },

      POST: async ({ request }) => {
        // Force-provision: create the auth.users row for the currently
        // authenticated user. Idempotent. Requires an active session.
        const supabase = createSupabaseServerClient();
        const {
          data: { user },
          error: getUserError,
        } = await supabase.auth.getUser();
        if (getUserError || !user) {
          return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
        }

        const log: string[] = [];
        try {
          const lookup = await supabaseAdmin.auth.admin.getUserById(user.id);
          if (lookup.data?.user) {
            log.push(`User ${user.id} already exists in auth.users, nothing to do.`);
            return Response.json({ ok: true, log, created: false });
          }
          log.push(`User ${user.id} NOT in auth.users, attempting create...`);

          const { data: created, error: createError } =
            await supabaseAdmin.auth.admin.createUser({
              id: user.id,
              email: user.email ?? undefined,
              email_confirm: true,
              user_metadata: user.user_metadata ?? {},
              app_metadata: user.app_metadata ?? {},
            });
          if (createError) {
            log.push(`createUser FAILED: ${createError.message}`);
            return Response.json(
              {
                ok: false,
                log,
                error: createError.message,
                hint:
                  "This usually means SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY on Vercel " +
                  "point to a different Supabase project than the one that issued your JWT. " +
                  "Fix the env vars in Vercel → Project → Settings → Environment Variables " +
                  "and re-deploy, then sign in again.",
              },
              { status: 502 },
            );
          }
          log.push(`createUser OK, returned id=${created?.user?.id ?? "n/a"}`);

          // Verify the row is now there.
          const verify = await supabaseAdmin.auth.admin.getUserById(user.id);
          log.push(`post-create lookup: ${verify.data?.user ? "present" : "missing"}`);

          return Response.json({ ok: true, log, created: true });
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          log.push(`exception: ${message}`);
          return Response.json({ ok: false, log, error: message }, { status: 500 });
        }
      },
    },
  },
});
