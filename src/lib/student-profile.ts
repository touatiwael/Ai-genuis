// Student profile + XP + streak — hybrid: server-backed via Supabase + localStorage fallback.
import { createServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createScopedDb } from "@/integrations/supabase/scoped.server";
import { queryKeys } from "@/lib/query-keys";

export type Gender = "male" | "female";
export type InstitutionType = "school" | "college" | "university";

export interface StudentProfile {
  avatarDataUrl: string | null;
  institutionType: InstitutionType;
  institutionName: string;
  className: string;
  age: number | null;
  gender: Gender | null;
}

const DEFAULT_PROFILE: StudentProfile = {
  avatarDataUrl: null,
  institutionType: "school",
  institutionName: "",
  className: "",
  age: null,
  gender: null,
};

// ─── Server functions ───────────────────────────────────────────────────────

const getProfileFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(
    async ({ context }): Promise<{ profile: StudentProfile; xp: number; streak: number }> => {
      const db = createScopedDb(context);

      const { data: p } = await db
        .ownedSelect("profiles", "avatar_url, grade, display_name", "id")
        .single();

      // Count XP from progress_events
      const { count: xpCount } = await db.ownedSelect("progress_events", "*", "user_id", {
        count: "exact",
        head: true,
      });

      // Compute streak: count consecutive days with at least one event
      const { data: events } = await db
        .ownedSelect("progress_events", "created_at", "user_id")
        .order("created_at", { ascending: false })
        .limit(90);

      let streak = 0;
      if (events && events.length > 0) {
        const days = new Set(
          events.map((e: { created_at: string }) =>
            new Date(e.created_at).toISOString().slice(0, 10),
          ),
        );
        const today = new Date();
        for (let i = 0; i < 90; i++) {
          const d = new Date(today);
          d.setDate(d.getDate() - i);
          if (days.has(d.toISOString().slice(0, 10))) {
            streak++;
          } else if (i > 0) {
            break; // streak broken
          }
        }
      }

      return {
        profile: {
          avatarDataUrl: p?.avatar_url ?? null,
          institutionType: "school",
          institutionName: "",
          className: p?.grade ?? "",
          age: null,
          gender: null,
        },
        xp: (xpCount ?? 0) * 15, // Simple XP: 15 per event
        streak,
      };
    },
  );

const updateProfileFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => data as { profile: Partial<StudentProfile> })
  .handler(async ({ context, data: { profile } }): Promise<void> => {
    const db = createScopedDb(context);
    const updates: Record<string, any> = {};
    if (profile.avatarDataUrl !== undefined) updates.avatar_url = profile.avatarDataUrl;
    if (profile.className !== undefined) updates.grade = profile.className;
    await db.ownedUpdate("profiles", updates, "id");
  });

const addXpEventFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => data as { kind: string; metadata?: Record<string, unknown> })
  .handler(async ({ context, data }): Promise<void> => {
    const db = createScopedDb(context);
    await db.insertOwned(
      "progress_events",
      {
        kind: data.kind,
        metadata: (data.metadata ?? null) as any,
      },
      "user_id",
    );
  });

// ─── React hooks ────────────────────────────────────────────────────────────

export function useProfile() {
  const query = useQuery({
    queryKey: queryKeys.student.profile,
    queryFn: async () => {
      try {
        const result = await getProfileFn();
        return result.profile;
      } catch {
        return DEFAULT_PROFILE;
      }
    },
    staleTime: 60_000,
  });
  return query.data ?? DEFAULT_PROFILE;
}

export function useXp() {
  const query = useQuery({
    queryKey: queryKeys.student.progress,
    queryFn: async () => {
      try {
        const result = await getProfileFn();
        return result.xp;
      } catch {
        return 0;
      }
    },
    staleTime: 60_000,
  });
  return query.data ?? 0;
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (profile: Partial<StudentProfile>) => updateProfileFn({ data: { profile } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.student.profile }),
  });
}

export function useAddXpEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { kind: string; metadata?: Record<string, unknown> }) =>
      addXpEventFn({ data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.student.progress }),
  });
}

// ─── Legacy compatibility ───────────────────────────────────────────────────

/** @deprecated Use useProfile hook */
export function readProfile(): StudentProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem("mg.profile");
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<StudentProfile>) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

/** @deprecated Use useUpdateProfile hook */
export function writeProfile(p: StudentProfile) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem("mg.profile", JSON.stringify(p));
  window.dispatchEvent(new CustomEvent("mg-profile-change"));
}

/** @deprecated Use useXp hook */
export function readXp(): number {
  if (typeof window === "undefined") return 0;
  const n = Number(window.localStorage.getItem("mg.xp") ?? "0");
  return Number.isFinite(n) ? n : 0;
}

/** @deprecated Use useAddXpEvent hook */
export function addXp(delta: number): number {
  const next = Math.max(0, readXp() + delta);
  if (typeof window !== "undefined") {
    window.localStorage.setItem("mg.xp", String(next));
    window.dispatchEvent(new CustomEvent("mg-xp-change"));
  }
  return next;
}

export function readStreak(): number {
  if (typeof window === "undefined") return 0;
  const n = Number(window.localStorage.getItem("mg.streak") ?? "7");
  return Number.isFinite(n) ? n : 0;
}

export function difficultyForXp(xp: number): "easy" | "medium" | "hard" | "expert" {
  if (xp < 200) return "easy";
  if (xp < 800) return "medium";
  if (xp < 2000) return "hard";
  return "expert";
}

export function xpAwardFor(difficulty: string, correct: boolean): number {
  const gains = { easy: 15, medium: 30, hard: 55, expert: 90 } as const;
  const losses = { easy: 5, medium: 10, hard: 18, expert: 25 } as const;
  const g = gains[difficulty as keyof typeof gains] ?? 15;
  const l = losses[difficulty as keyof typeof losses] ?? 5;
  return correct ? g : -l;
}
