// Teacher data — hybrid: DB-backed server functions + mock fallback for demo.
import { createServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { requireRole } from "@/integrations/supabase/auth-middleware";
import { queryKeys } from "@/lib/query-keys";

// ─── Types (unchanged) ─────────────────────────────────────────────────────

export interface TeacherClass {
  id: string;
  name: string;
  grade: string;
  studentCount: number;
  avgMastery: number; // 0-100
  activeStreaks: number;
  weeklyXp: number;
  color: string;
}

export type AssignmentStatus = "draft" | "active" | "grading" | "closed";

export interface Assignment {
  id: string;
  title: string;
  className: string;
  topic: "Algebra" | "Geometry" | "Calculus" | "Probability";
  dueDate: string; // ISO date
  status: AssignmentStatus;
  submitted: number;
  total: number;
  avgScore?: number;
}

export interface StudentRow {
  id: string;
  name: string;
  className: string;
  mastery: number;
  streak: number;
  lastActive: string;
  atRisk: boolean;
}

export interface ReviewItem {
  id: string;
  studentName: string;
  className: string;
  topic: string;
  submittedAt: string; // ISO date
  attemptStatus: "pending" | "reviewed";
}

// ─── Server functions ───────────────────────────────────────────────────────

const listClassesFn = createServerFn({ method: "GET" })
  .middleware([requireRole(["teacher", "admin"])])
  .handler(async ({ context }): Promise<TeacherClass[]> => {
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("classes")
      .select("id, name, invite_code, created_at")
      .eq("teacher_id", userId)
      .order("created_at", { ascending: true });

    if (error || !data?.length) return [];

    // Count students per class
    const classIds = data.map((c: { id: string }) => c.id);
    const { data: members } = await supabase
      .from("class_members")
      .select("class_id")
      .in("class_id", classIds);

    const countMap = new Map<string, number>();
    for (const m of members ?? []) {
      countMap.set(m.class_id, (countMap.get(m.class_id) ?? 0) + 1);
    }

    const colors = ["primary", "gold", "success", "primary"];
    return data.map((c: { id: string; name: string }, i: number) => ({
      id: c.id,
      name: c.name,
      grade: "",
      studentCount: countMap.get(c.id) ?? 0,
      avgMastery: 0,
      activeStreaks: 0,
      weeklyXp: 0,
      color: colors[i % colors.length],
    }));
  });

const listStudentsFn = createServerFn({ method: "GET" })
  .validator((d: { classId?: string }) => d)
  .middleware([requireRole(["teacher", "admin"])])
  .handler(async ({ data, context }): Promise<StudentRow[]> => {
    const { supabase, userId } = context;

    // Get teacher's classes
    const { data: classes } = await supabase
      .from("classes")
      .select("id, name")
      .eq("teacher_id", userId);

    if (!classes?.length) return [];

    const classIds = classes.map((c: { id: string }) => c.id);
    const classNameMap = new Map(classes.map((c: { id: string; name: string }) => [c.id, c.name]));

    // Get students in these classes
    const { data: members } = await supabase
      .from("class_members")
      .select("class_id, student_id")
      .in("class_id", classIds);

    if (!members?.length) return [];

    const studentIds = [...new Set(members.map((m: { student_id: string }) => m.student_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, display_name, updated_at")
      .in("id", studentIds);

    const studentClassMap = new Map<string, string>();
    for (const m of members) {
      studentClassMap.set(m.student_id, classNameMap.get(m.class_id) ?? "");
    }

    return (profiles ?? []).map(
      (p: { id: string; display_name: string | null; updated_at: string }) => ({
        id: p.id,
        name: p.display_name || "—",
        className: studentClassMap.get(p.id) ?? "",
        mastery: 0,
        streak: 0,
        lastActive: p.updated_at
          ? `${Math.round((Date.now() - new Date(p.updated_at).getTime()) / 3600000)}h ago`
          : "—",
        atRisk: false,
      }),
    );
  });

// ─── React hooks ────────────────────────────────────────────────────────────

export function useClasses(): TeacherClass[] {
  const query = useQuery({
    queryKey: queryKeys.teacher.classes,
    queryFn: async () => {
      return await listClassesFn();
    },
    staleTime: 60_000,
  });
  return query.data ?? [];
}

export function useTeacherStudents(classId?: string) {
  return useQuery({
    queryKey: classId ? ["teacher", "students", classId] : ["teacher", "students"],
    queryFn: () => listStudentsFn({ data: { classId } }),
    staleTime: 60_000,
  });
}

export function useReviewQueue() {
  return useQuery({
    queryKey: ["teacher", "review-queue"],
    queryFn: async () => {
      // Empty array since there's no backend for this yet
      return [] as ReviewItem[];
    },
    staleTime: 60_000,
  });
}

export function useStudents(): StudentRow[] {
  const query = useQuery({
    queryKey: queryKeys.teacher.students("all"),
    queryFn: async () => {
      return await listStudentsFn({ data: {} });
    },
    staleTime: 60_000,
  });
  return query.data ?? [];
}

export function useAssignments(): Assignment[] {
  const query = useQuery({
    queryKey: ["teacher", "assignments"],
    queryFn: async () => {
      return [] as Assignment[];
    },
    staleTime: 60_000,
  });
  return query.data ?? [];
}

export function useClassTrend() {
  const query = useQuery({
    queryKey: ["teacher", "analytics", "trend"],
    queryFn: async () => {
      return [] as { week: string; mastery: number }[];
    },
    staleTime: 60_000,
  });
  return query.data ?? [];
}

export function useTopicBreakdown() {
  const query = useQuery({
    queryKey: ["teacher", "analytics", "topic-breakdown"],
    queryFn: async () => {
      return [] as { topic: string; mastery: number; gap: number }[];
    },
    staleTime: 60_000,
  });
  return query.data ?? [];
}
