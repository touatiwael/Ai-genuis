// Scoped, owner-aware Supabase access built on top of the service_role client.
//
// The whole app talks to Supabase with the service_role key (which BYPASSES RLS),
// so tenant isolation is enforced in application code. Calling `supabaseAdmin`
// directly is easy to get wrong: forget one owner filter and you leak another
// user's rows. This helper makes the safe path the default and the unsafe path
// explicit + greppable (`adminEscapeHatch`).
//
// Server-only: never import from client bundles.
import type { supabaseAdmin } from "@/integrations/supabase/client.server";

export type AppRole = "student" | "teacher" | "admin";

type AdminClient = typeof supabaseAdmin;

export interface ScopedContext {
  userId: string;
  role: AppRole;
  supabase: AdminClient;
}

/**
 * Build an owner-scoped DB facade for the authenticated user in `ctx`.
 *
 * - `ownedSelect/Update/Delete` return builders already filtered by the owner
 *   column, so additional `.eq(...)` chaining is ANDed and cannot widen scope.
 * - `insertOwned/upsertOwned` force the owner column to the current user,
 *   ignoring any owner value supplied by the caller.
 * - `assertOwns` verifies ownership before mutating a child/transitively-owned row.
 * - `adminEscapeHatch` is the raw service_role client for legitimate cross-user
 *   access (teacher/admin). It is intentionally verbose so `rg "adminEscapeHatch"`
 *   surfaces every cross-tenant query for review, and such call sites must sit
 *   behind `requireRole([...])`.
 */
export function createScopedDb(ctx: ScopedContext) {
  const admin = ctx.supabase as any;
  const userId = ctx.userId;

  function withOwner<T extends Record<string, any>>(row: T, ownerCol: string): T {
    return { ...row, [ownerCol]: userId };
  }

  return {
    userId,
    role: ctx.role,

    ownedSelect(
      table: string,
      columns = "*",
      ownerCol = "user_id",
      options?: { count?: "exact" | "planned" | "estimated"; head?: boolean },
    ) {
      return admin.from(table).select(columns, options).eq(ownerCol, userId);
    },

    ownedUpdate(table: string, values: Record<string, any>, ownerCol = "user_id") {
      return admin.from(table).update(values).eq(ownerCol, userId);
    },

    ownedDelete(table: string, ownerCol = "user_id") {
      return admin.from(table).delete().eq(ownerCol, userId);
    },

    insertOwned(
      table: string,
      row: Record<string, any> | Record<string, any>[],
      ownerCol = "user_id",
    ) {
      const payload = Array.isArray(row)
        ? row.map((r) => withOwner(r, ownerCol))
        : withOwner(row, ownerCol);
      return admin.from(table).insert(payload);
    },

    upsertOwned(
      table: string,
      row: Record<string, any> | Record<string, any>[],
      options?: { onConflict?: string },
      ownerCol = "user_id",
    ) {
      const payload = Array.isArray(row)
        ? row.map((r) => withOwner(r, ownerCol))
        : withOwner(row, ownerCol);
      return admin.from(table).upsert(payload, options);
    },

    /**
     * Throw unless the current user owns row `id` in `table`. Use before mutating
     * a transitively-owned child (e.g. tutor_messages scoped via its thread).
     */
    async assertOwns(table: string, id: string, ownerCol = "user_id"): Promise<void> {
      const { data } = await admin.from(table).select(ownerCol).eq("id", id).maybeSingle();
      if (!data || data[ownerCol] !== userId) {
        throw new Error("Forbidden: not the owner");
      }
    },

    /** Raw service_role client. Cross-user access only, behind requireRole. */
    get adminEscapeHatch(): AdminClient {
      return ctx.supabase;
    },
  };
}

export type ScopedDb = ReturnType<typeof createScopedDb>;
