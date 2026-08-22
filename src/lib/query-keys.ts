// Centralized query key factory for all React Query queries.
// Keeps cache keys consistent and makes invalidation predictable.

export const queryKeys = {
  // Tutor threads
  threads: {
    all: ["tutor-threads"] as const,
    detail: (id: string) => ["tutor-threads", id] as const,
  },

  // Admin data
  admin: {
    users: ["admin", "users"] as const,
    reports: ["admin", "reports"] as const,
    system: ["admin", "system"] as const,
  },

  // Teacher data
  teacher: {
    classes: ["teacher", "classes"] as const,
    assignments: (classId?: string) =>
      classId
        ? (["teacher", "assignments", classId] as const)
        : (["teacher", "assignments"] as const),
    meetings: ["teacher", "meetings"] as const,
    analytics: (classId?: string) =>
      classId ? (["teacher", "analytics", classId] as const) : (["teacher", "analytics"] as const),
    students: (classId?: string) =>
      classId ? (["teacher", "students", classId] as const) : (["teacher", "students"] as const),
    lessons: ["teacher", "lessons"] as const,
    lessonDetail: (id: string) => ["teacher", "lessons", id] as const,
  },

  // Student data
  student: {
    profile: ["student", "profile"] as const,
    progress: ["student", "progress"] as const,
    lessons: ["student", "lessons"] as const,
    lessonDetail: (id: string) => ["student", "lessons", id] as const,
    exercises: ["student", "exercises"] as const,
  },

  // Exercises
  exercises: {
    all: ["exercises"] as const,
    detail: (id: string) => ["exercises", id] as const,
    attempts: (exerciseId: string) => ["exercises", exerciseId, "attempts"] as const,
  },

  // Feedback
  feedback: {
    byMessage: (messageId: string) => ["feedback", messageId] as const,
  },
} as const;
