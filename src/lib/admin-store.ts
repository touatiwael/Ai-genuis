// Postgres-backed admin store (replaces localStorage version).
// Provides React Query hooks for users, reports, and block management.

import { createServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { requireSupabaseAuth, requireRole } from "@/integrations/supabase/auth-middleware";
import { queryKeys } from "@/lib/query-keys";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface AdminReport {
  id: string;
  fromName: string;
  fromEmail: string;
  fromRole: "student" | "teacher";
  subject: string;
  message: string;
  ts: number;
  read: boolean;
}

export interface OrgUser {
  id: string;
  name: string;
  email: string;
  role: "student" | "teacher" | "admin";
  status: "active" | "invited" | "suspended";
  lastActive: string;
  joined: string;
}

// ─── Server functions: Reports ──────────────────────────────────────────────

const listReportsFn = createServerFn({ method: "GET" })
  .middleware([requireRole(["admin"])])
  .handler(async ({ context }): Promise<AdminReport[]> => {
    const { supabase } = context;
    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    return (data ?? []).map((r: Record<string, unknown>) => ({
      id: r.id as string,
      fromName: r.from_name as string,
      fromEmail: r.from_email as string,
      fromRole: r.from_role as "student" | "teacher",
      subject: r.subject as string,
      message: r.message as string,
      ts: new Date(r.created_at as string).getTime(),
      read: r.read as boolean,
    }));
  });

const markAllReportsReadFn = createServerFn({ method: "POST" })
  .middleware([requireRole(["admin"])])
  .handler(async ({ context }): Promise<void> => {
    const { supabase } = context;
    await supabase.from("reports").update({ read: true }).eq("read", false);
  });

// ─── Server functions: Users ────────────────────────────────────────────────

const listUsersFn = createServerFn({ method: "GET" })
  .middleware([requireRole(["admin"])])
  .handler(async ({ context }): Promise<OrgUser[]> => {
    const { supabase } = context;
    const { data: profiles, error } = await supabase
      .from("profiles")
      .select("id, display_name, locale, blocked_at, created_at, updated_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    const { data: roles } = await supabase.from("user_roles").select("user_id, role");

    const roleMap = new Map<string, string>();
    for (const r of roles ?? []) {
      roleMap.set(r.user_id, r.role);
    }

    return (profiles ?? []).map((p: Record<string, unknown>) => ({
      id: p.id as string,
      name: (p.display_name as string) || "—",
      email: "", // Email not in profiles table; would need auth.users join via service role
      role: (roleMap.get(p.id as string) as OrgUser["role"]) || "student",
      status: p.blocked_at ? ("suspended" as const) : ("active" as const),
      lastActive: p.updated_at ? new Date(p.updated_at as string).toLocaleDateString() : "—",
      joined: p.created_at ? new Date(p.created_at as string).toISOString().slice(0, 10) : "—",
    }));
  });

const blockUserFn = createServerFn({ method: "POST" })
  .middleware([requireRole(["admin"])])
  .inputValidator((data: unknown) => data as { userId: string })
  .handler(async ({ context, data: { userId } }): Promise<void> => {
    const { supabase } = context;
    await supabase
      .from("profiles")
      .update({ blocked_at: new Date().toISOString() })
      .eq("id", userId);
  });

const unblockUserFn = createServerFn({ method: "POST" })
  .middleware([requireRole(["admin"])])
  .inputValidator((data: unknown) => data as { userId: string })
  .handler(async ({ context, data: { userId } }): Promise<void> => {
    const { supabase } = context;
    await supabase.from("profiles").update({ blocked_at: null }).eq("id", userId);
  });

const deleteUserFn = createServerFn({ method: "POST" })
  .middleware([requireRole(["admin"])])
  .inputValidator((data: unknown) => data as { userId: string })
  .handler(async ({ context, data: { userId } }): Promise<void> => {
    const { supabase } = context;
    // Soft-delete: block + mark in profiles. Hard delete requires service_role on auth.users.
    await supabase
      .from("profiles")
      .update({ blocked_at: new Date().toISOString(), display_name: "[deleted]" })
      .eq("id", userId);
  });

// ─── React hooks ────────────────────────────────────────────────────────────

export function useReports(): AdminReport[] {
  const query = useQuery({
    queryKey: queryKeys.admin.reports,
    queryFn: () => listReportsFn(),
    staleTime: 60_000,
  });
  return query.data ?? [];
}

export function useMarkAllReportsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => markAllReportsReadFn(),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.reports }),
  });
}

export function useMergedUsers(): OrgUser[] {
  const query = useQuery({
    queryKey: queryKeys.admin.users,
    queryFn: () => listUsersFn(),
    staleTime: 60_000,
  });
  return query.data ?? [];
}

export function useBlockedEmails(): string[] {
  const users = useMergedUsers();
  return users.filter((u) => u.status === "suspended").map((u) => u.email);
}

export function useBlockUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => blockUserFn({ data: { userId } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.users }),
  });
}

export function useUnblockUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => unblockUserFn({ data: { userId } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.users }),
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => deleteUserFn({ data: { userId } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.admin.users }),
  });
}

// ─── Legacy compatibility stubs ─────────────────────────────────────────────

/** @deprecated Use useReports hook */
export function addReport(_input: Omit<AdminReport, "id" | "ts" | "read">) {}

/** @deprecated Use useMarkAllReportsRead hook */
export function markAllReportsRead() {}

/** @deprecated Client-side check removed; use server-side block via profiles.blocked_at */
export function isEmailBlocked(_email: string): boolean {
  return false;
}

/** @deprecated Use useDeleteUser hook */
export function deleteUser(_id: string) {}

/** @deprecated Use useBlockUser hook */
export function blockEmail(_email: string) {}

/** @deprecated Use useUnblockUser hook */
export function unblockEmail(_email: string) {}

/** @deprecated Invitations now handled via auth system */
export function addInvitedUser(_input: {
  email: string;
  name?: string;
  role: "student" | "teacher" | "admin";
}) {
  return {
    id: "",
    name: "",
    email: "",
    role: "student" as const,
    status: "invited" as const,
    lastActive: "—",
    joined: "",
  };
}
