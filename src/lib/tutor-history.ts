// Postgres-backed tutor chat threads (replaces localStorage version).
import { createServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { createScopedDb } from "@/integrations/supabase/scoped.server";
import type { UIMessage } from "ai";

/**
 * Last-line defense: ensure the current user exists in `auth.users` of the
 * Supabase project the server is talking to. The auth middleware also does
 * this, but routing this through a shared helper makes the guarantee
 * survive module-level caching quirks and any future routes that don't
 * use the same middleware chain.
 */
async function ensureUserRow(userId: string, email: string | null | undefined): Promise<void> {
  const { data: existing, error: lookupError } =
    await supabaseAdmin.auth.admin.getUserById(userId);
  if (existing?.user) return;
  if (lookupError && !lookupError.message.toLowerCase().includes("not found")) {
    console.warn(`[tutor-history] getUserById error: ${lookupError.message}`);
  }
  const { error: createError } = await supabaseAdmin.auth.admin.createUser({
    id: userId,
    email: email ?? undefined,
    email_confirm: true,
  });
  if (createError && !createError.message.toLowerCase().includes("already")) {
    throw new Error(`ensureUserRow failed for ${userId}: ${createError.message}`);
  }
}

// ─── Types ──────────────────────────────────────────────────────────────────

export interface TutorThread {
  id: string;
  title: string;
  updatedAt: number; // epoch ms, for backward compatibility
  messages: UIMessage[];
}

// ─── Query keys ─────────────────────────────────────────────────────────────

export const threadKeys = {
  all: ["tutor-threads"] as const,
  detail: (id: string) => ["tutor-threads", id] as const,
};

// ─── Server functions ───────────────────────────────────────────────────────

export const listThreadsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<any> => {
    const db = createScopedDb(context);

    const { data: threads, error } = await db
      .ownedSelect("tutor_threads", "id, title, updated_at", "user_id")
      .order("updated_at", { ascending: false })
      .limit(100);

    if (error) throw new Error(error.message);
    if (!threads?.length) return [];

    // Messages are reachable only via threads we just confirmed the user owns.
    const threadIds = threads.map((t: { id: string }) => t.id);
    const { data: messages, error: msgError } = await db.adminEscapeHatch
      .from("tutor_messages")
      .select("id, thread_id, role, parts, is_exercise, created_at")
      .in("thread_id", threadIds)
      .order("created_at", { ascending: true });

    if (msgError) throw new Error(msgError.message);

    const messagesByThread = new Map<string, UIMessage[]>();
    for (const msg of messages ?? []) {
      const threadMsgs = messagesByThread.get(msg.thread_id) ?? [];
      const parts = (msg.parts as any[]) ?? [];
      threadMsgs.push({
        id: msg.id,
        role: msg.role as "user" | "assistant",
        parts: parts as UIMessage["parts"],
        content: parts.map((p) => (p.type === "text" ? p.text || "" : "")).join(""),
        createdAt: new Date(msg.created_at),
      } as UIMessage);
      messagesByThread.set(msg.thread_id, threadMsgs);
    }

    return threads.map((t: { id: string; title: string; updated_at: string }) => ({
      id: t.id,
      title: t.title || "…",
      updatedAt: new Date(t.updated_at).getTime(),
      messages: messagesByThread.get(t.id) ?? [],
    }));
  });

export const createThreadFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<any> => {
    const db = createScopedDb(context);

    // Last-line defense: guarantee the user row exists in auth.users before
    // the insert. See ensureUserRow comment for the why.
    try {
      await ensureUserRow(context.userId, undefined);
    } catch (err) {
      console.error("[tutor-history] ensureUserRow failed:", err);
      throw err;
    }

    const { data, error } = await db
      .insertOwned("tutor_threads", { title: "", lang: "fr" }, "user_id")
      .select("id, title, updated_at")
      .single();

    if (error) throw new Error(error.message);

    return {
      id: data.id,
      title: "",
      updatedAt: new Date(data.updated_at).getTime(),
      messages: [],
    };
  });

export const upsertThreadFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => data as { threadId: string; messages: any[] })
  .handler(async ({ context, data: { threadId, messages } }): Promise<any> => {
    const db = createScopedDb(context);

    // Derive title from first user message
    const firstUser = messages.find((m) => m.role === "user");
    const title = firstUser
      ? (firstUser.parts ?? [])
          .map((p: { type: string; text?: string }) => (p.type === "text" ? (p.text ?? "") : ""))
          .join(" ")
          .trim()
          .slice(0, 60) || "…"
      : "…";

    // Guard against thread takeover: an upsert on a conflicting `id` would otherwise
    // let a caller reassign another user's thread to themselves and overwrite it.
    // Only enforce ownership when the thread already exists; a brand-new id is fine.
    const { data: existing } = await db.adminEscapeHatch
      .from("tutor_threads")
      .select("user_id")
      .eq("id", threadId)
      .maybeSingle();
    if (existing && existing.user_id !== db.userId) {
      throw new Error("Forbidden: not the owner");
    }

    // Upsert the thread (owner column forced to the current user).
    await db.upsertOwned(
      "tutor_threads",
      { id: threadId, title, updated_at: new Date().toISOString() },
      { onConflict: "id" },
      "user_id",
    );

    // Delete existing messages and re-insert (simpler than diffing). Safe now that
    // thread ownership is verified above.
    await db.adminEscapeHatch.from("tutor_messages").delete().eq("thread_id", threadId);

    if (messages.length > 0) {
      const rows = messages.map((m) => {
        // AI SDK may provide content instead of parts
        const parts = m.parts ?? [{ type: "text", text: m.content || "" }];
        const messageId =
          typeof m.id === "string" &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(m.id)
            ? m.id
            : crypto.randomUUID();
        return {
          id: messageId,
          thread_id: threadId,
          role: m.role,
          parts: parts,
          is_exercise:
            m.role === "assistant" &&
            parts.some(
              (p: { type: string; text?: string }) =>
                p.type === "text" && /^\s*\[EXERCISE\]/i.test(p.text ?? ""),
            ),
        };
      });
      const { error } = await db.adminEscapeHatch.from("tutor_messages").insert(rows);
      if (error) throw new Error(error.message);
    }
  });

export const deleteThreadFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => data as { threadId: string })
  .handler(async ({ context, data: { threadId } }): Promise<any> => {
    const db = createScopedDb(context);

    // Owner-scoped delete: filtering by user_id AND id means another user's thread
    // cannot be deleted even if its id is known.
    const { error } = await db.ownedDelete("tutor_threads", "user_id").eq("id", threadId);
    if (error) throw new Error(error.message);
  });

// ─── React hooks ────────────────────────────────────────────────────────────

export function useThreads() {
  return useQuery({
    queryKey: threadKeys.all,
    queryFn: async () => {
      const data = await listThreadsFn();
      return data as TutorThread[];
    },
  });
}

export function useCreateThread() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => createThreadFn(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: threadKeys.all });
    },
  });
}

export function useUpsertThread() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ threadId, messages }: { threadId: string; messages: UIMessage[] }) =>
      upsertThreadFn({ data: { threadId, messages } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: threadKeys.all });
    },
  });
}

export function useDeleteThread() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (threadId: string) => deleteThreadFn({ data: { threadId } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: threadKeys.all });
    },
  });
}

// ─── Legacy compatibility (for non-hook contexts) ───────────────────────────

/** @deprecated Use useCreateThread hook instead */
export function createThread(id?: string): TutorThread {
  return {
    id: id ?? (typeof crypto !== "undefined" ? crypto.randomUUID() : String(Date.now())),
    title: "",
    updatedAt: Date.now(),
    messages: [],
  };
}

/** @deprecated Use getThread query instead */
export function getThread(_id: string): TutorThread | undefined {
  return undefined; // Callers should migrate to useQuery
}

/** @deprecated No-op, use useUpsertThread hook */
export function upsertThread(_id: string, _messages: UIMessage[]) {}

/** @deprecated No-op, use useDeleteThread hook */
export function deleteThread(_id: string) {}
