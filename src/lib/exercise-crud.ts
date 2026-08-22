// Exercise CRUD: server functions for structured exercise management.
import { createServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createScopedDb } from "@/integrations/supabase/scoped.server";
import { queryKeys } from "@/lib/query-keys";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface Exercise {
  id: string;
  threadId?: string;
  authorId?: string;
  topic?: string;
  difficulty?: number;
  statementMd: string;
  solutionMd?: string;
  createdAt: string;
}

export interface ExerciseAttempt {
  id: string;
  exerciseId: string;
  answerMd?: string;
  isCorrect?: boolean;
  aiFeedbackMd?: string;
  createdAt: string;
}

// ─── Server functions ───────────────────────────────────────────────────────

export const listExercisesFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Exercise[]> => {
    const db = createScopedDb(context);
    const { data, error } = await db
      .ownedSelect("exercises", "*", "author_id")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return (data ?? []).map((e: Record<string, unknown>) => ({
      id: e.id as string,
      threadId: (e.thread_id as string) ?? undefined,
      authorId: (e.author_id as string) ?? undefined,
      topic: (e.topic as string) ?? undefined,
      difficulty: e.difficulty as number | undefined,
      statementMd: e.statement_md as string,
      solutionMd: (e.solution_md as string) ?? undefined,
      createdAt: e.created_at as string,
    }));
  });

export const getExerciseFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => data as { exerciseId: string })
  .handler(async ({ context, data: { exerciseId } }): Promise<Exercise | null> => {
    const db = createScopedDb(context);
    // Shared read: a student must read a teacher-authored exercise to attempt it,
    // so the row itself is not owner-scoped. But `solution_md` (the answer) must not
    // leak to non-authors — only the author sees the solution.
    const { data, error } = await db.adminEscapeHatch
      .from("exercises")
      .select("*")
      .eq("id", exerciseId)
      .single();
    if (error || !data) return null;
    const isAuthor = data.author_id === db.userId;
    return {
      id: data.id,
      threadId: data.thread_id ?? undefined,
      authorId: data.author_id ?? undefined,
      topic: data.topic ?? undefined,
      difficulty: data.difficulty ?? undefined,
      statementMd: data.statement_md,
      solutionMd: isAuthor ? (data.solution_md ?? undefined) : undefined,
      createdAt: data.created_at,
    };
  });

export const createExerciseFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (data: unknown) =>
      data as {
        threadId?: string;
        topic?: string;
        difficulty?: number;
        statementMd: string;
        solutionMd?: string;
      },
  )
  .handler(async ({ context, data }): Promise<Exercise> => {
    const db = createScopedDb(context);
    const { data: row, error } = await db
      .insertOwned(
        "exercises",
        {
          thread_id: data.threadId || null,
          topic: data.topic || null,
          difficulty: data.difficulty ?? null,
          statement_md: data.statementMd,
          solution_md: data.solutionMd || null,
        },
        "author_id",
      )
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return {
      id: row.id,
      threadId: row.thread_id ?? undefined,
      authorId: row.author_id ?? undefined,
      topic: row.topic ?? undefined,
      difficulty: row.difficulty ?? undefined,
      statementMd: row.statement_md,
      solutionMd: row.solution_md ?? undefined,
      createdAt: row.created_at,
    };
  });

export const submitAttemptFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (data: unknown) =>
      data as {
        exerciseId: string;
        answerMd: string;
        isCorrect?: boolean;
        aiFeedbackMd?: string;
      },
  )
  .handler(async ({ context, data }): Promise<ExerciseAttempt> => {
    const db = createScopedDb(context);
    const { data: row, error } = await db
      .insertOwned(
        "exercise_attempts",
        {
          exercise_id: data.exerciseId,
          answer_md: data.answerMd,
          is_correct: data.isCorrect ?? null,
          ai_feedback_md: data.aiFeedbackMd || null,
        },
        "student_id",
      )
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return {
      id: row.id,
      exerciseId: row.exercise_id,
      answerMd: row.answer_md ?? undefined,
      isCorrect: row.is_correct ?? undefined,
      aiFeedbackMd: row.ai_feedback_md ?? undefined,
      createdAt: row.created_at,
    };
  });

// ─── React hooks ────────────────────────────────────────────────────────────

export function useExercises() {
  return useQuery({
    queryKey: queryKeys.exercises.all,
    queryFn: () => listExercisesFn(),
    staleTime: 60_000,
  });
}

export function useExercise(exerciseId: string) {
  return useQuery({
    queryKey: queryKeys.exercises.detail(exerciseId),
    queryFn: () => getExerciseFn({ data: { exerciseId } }),
    staleTime: 60_000,
    enabled: !!exerciseId,
  });
}

export function useCreateExercise() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      threadId?: string;
      topic?: string;
      difficulty?: number;
      statementMd: string;
      solutionMd?: string;
    }) => createExerciseFn({ data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.exercises.all }),
  });
}

export function useSubmitAttempt() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      exerciseId: string;
      answerMd: string;
      isCorrect?: boolean;
      aiFeedbackMd?: string;
    }) => submitAttemptFn({ data }),
    onSuccess: (_result, variables) =>
      qc.invalidateQueries({
        queryKey: queryKeys.exercises.attempts(variables.exerciseId),
      }),
  });
}
