// Postgres-backed meetings store (replaces localStorage version).
// Provides React Query hooks for meeting CRUD.

import { createServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createScopedDb } from "@/integrations/supabase/scoped.server";
import { queryKeys } from "@/lib/query-keys";

// ─── Types (kept compatible with the teacher.meetings page) ─────────────────

export type MeetingField = "title" | "className" | "startsAt" | "durationMin" | "zoomUrl" | "notes";

export interface MeetingRevision {
  id: string;
  ts: number;
  editedByEmail?: string;
  changes: Array<{ field: MeetingField; from: string; to: string }>;
}

export interface ZoomMeeting {
  id: string;
  title: string;
  className: string;
  startsAt: string; // ISO datetime
  durationMin: number;
  zoomUrl: string;
  notes?: string;
  createdAt: number;
  createdByEmail?: string;
  revisions?: MeetingRevision[];
  historyPublic?: boolean;
}

export interface StudentNotification {
  id: string;
  kind: "meeting" | "meeting-edit" | "info";
  title: string;
  message: string;
  meetingId?: string;
  className?: string;
  ts: number;
  read: boolean;
}

// ─── Server functions ───────────────────────────────────────────────────────

const listMeetingsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ZoomMeeting[]> => {
    const db = createScopedDb(context);
    const { data, error } = await db
      .ownedSelect("meetings", "*", "teacher_id")
      .order("starts_at", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map((m: Record<string, unknown>) => ({
      id: m.id as string,
      title: (m.title as string) || "",
      className: "", // class name requires a join; kept empty for now
      startsAt: m.starts_at as string,
      durationMin: m.ends_at
        ? Math.round(
            (new Date(m.ends_at as string).getTime() - new Date(m.starts_at as string).getTime()) /
              60000,
          )
        : 60,
      zoomUrl: (m.join_url as string) || "",
      notes: "",
      createdAt: new Date(m.created_at as string).getTime(),
    }));
  });

const createMeetingFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (data: unknown) =>
      data as {
        title: string;
        classId?: string;
        startsAt: string;
        durationMin: number;
        joinUrl?: string;
      },
  )
  .handler(async ({ context, data }): Promise<ZoomMeeting> => {
    const db = createScopedDb(context);
    const endsAt = new Date(
      new Date(data.startsAt).getTime() + data.durationMin * 60000,
    ).toISOString();

    const { data: row, error } = await db
      .insertOwned(
        "meetings",
        {
          class_id: data.classId || null,
          title: data.title,
          starts_at: data.startsAt,
          ends_at: endsAt,
          join_url: data.joinUrl || null,
        },
        "teacher_id",
      )
      .select("*")
      .single();

    if (error) throw new Error(error.message);

    return {
      id: row.id,
      title: row.title || "",
      className: "",
      startsAt: row.starts_at,
      durationMin: data.durationMin,
      zoomUrl: row.join_url || "",
      createdAt: new Date(row.created_at).getTime(),
    };
  });

const deleteMeetingFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => data as { meetingId: string })
  .handler(async ({ context, data: { meetingId } }): Promise<void> => {
    const db = createScopedDb(context);
    // Owner-scoped: cannot delete another teacher's meeting even with its id.
    const { error } = await db.ownedDelete("meetings", "teacher_id").eq("id", meetingId);
    if (error) throw new Error(error.message);
  });

const updateMeetingFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (data: unknown) =>
      data as {
        meetingId: string;
        title?: string;
        startsAt?: string;
        durationMin?: number;
        joinUrl?: string;
      },
  )
  .handler(async ({ context, data }): Promise<void> => {
    const db = createScopedDb(context);
    const updates: Record<string, any> = {};
    if (data.title !== undefined) updates.title = data.title;
    if (data.startsAt !== undefined) updates.starts_at = data.startsAt;
    if (data.joinUrl !== undefined) updates.join_url = data.joinUrl;
    if (data.startsAt && data.durationMin) {
      updates.ends_at = new Date(
        new Date(data.startsAt).getTime() + data.durationMin * 60000,
      ).toISOString();
    }
    // Owner-scoped: cannot update another teacher's meeting even with its id.
    const { error } = await db
      .ownedUpdate("meetings", updates, "teacher_id")
      .eq("id", data.meetingId);
    if (error) throw new Error(error.message);
  });

// ─── React hooks ────────────────────────────────────────────────────────────

export function useMeetings(): ZoomMeeting[] {
  const query = useQuery({
    queryKey: queryKeys.teacher.meetings,
    queryFn: () => listMeetingsFn(),
    staleTime: 60_000,
  });
  return query.data ?? [];
}

export function useCreateMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      title: string;
      classId?: string;
      startsAt: string;
      durationMin: number;
      joinUrl?: string;
    }) => createMeetingFn({ data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.teacher.meetings }),
  });
}

export function useDeleteMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (meetingId: string) => deleteMeetingFn({ data: { meetingId } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.teacher.meetings }),
  });
}

export function useUpdateMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      meetingId: string;
      title?: string;
      startsAt?: string;
      durationMin?: number;
      joinUrl?: string;
    }) => updateMeetingFn({ data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.teacher.meetings }),
  });
}

// ─── Legacy compatibility stubs ─────────────────────────────────────────────
// These exist so pages that haven't been migrated yet don't crash on import.

/** @deprecated Use useMeetings hook */
export function useStoreMeetings(): ZoomMeeting[] {
  return [];
}

/** @deprecated Use useCreateMeeting hook */
export function addMeeting(_m: Omit<ZoomMeeting, "id" | "createdAt">) {}

/** @deprecated Use useDeleteMeeting hook */
export function removeMeeting(_id: string) {}

/** @deprecated Use useUpdateMeeting hook */
export function editMeeting(
  _id: string,
  _updates: Partial<Omit<ZoomMeeting, "id" | "createdAt" | "revisions">>,
  _editorEmail?: string,
) {}

/** @deprecated Notifications now handled via DB */
export function useStudentNotifications(_className?: string): StudentNotification[] {
  return [];
}

/** @deprecated */
export function markNotifRead(_id: string) {}

/** @deprecated */
export function toggleHistoryPublic(_meetingId: string) {}
