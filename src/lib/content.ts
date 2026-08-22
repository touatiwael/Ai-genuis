import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface Lesson {
  id: string;
  teacher_id: string;
  title: string;
  topic: string | null;
  level: string | null;
  description: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface LessonMaterial {
  id: string;
  lesson_id: string;
  kind: "video" | "pdf" | "image";
  title: string | null;
  url: string;
  storage_path: string | null;
  mime_type: string | null;
  sort_order: number;
  created_at: string;
}

export interface LessonWithMaterials extends Lesson {
  materials: LessonMaterial[];
}

const requireTeacher = (role?: string) => {
  if (role !== "teacher") {
    throw new Error("Unauthorized: Teacher role required");
  }
};

export const listPublishedLessonsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<LessonWithMaterials[]> => {
    const { supabase } = context;
    const { data, error } = await supabase
      .from("lessons")
      .select("*, materials:lesson_materials(*)")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("sort_order", { foreignTable: "materials", ascending: true });

    if (error) throw new Error(error.message);
    return data as LessonWithMaterials[];
  });

export const getLessonWithMaterialsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d: { lessonId: string }) => d)
  .handler(async ({ data, context }): Promise<LessonWithMaterials> => {
    const { supabase } = context;
    const { data: lesson, error } = await supabase
      .from("lessons")
      .select("*, materials:lesson_materials(*)")
      .eq("id", data.lessonId)
      .eq("published", true)
      .order("sort_order", { foreignTable: "materials", ascending: true })
      .single();

    if (error) throw new Error(error.message);
    return lesson as LessonWithMaterials;
  });

// ─── Teacher functions ──────────────────────────────────────────────────────

export const useTeacherLessonsFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<LessonWithMaterials[]> => {
    requireTeacher(context.role);
    const { supabase, userId } = context;
    const { data, error } = await supabase
      .from("lessons")
      .select("*, materials:lesson_materials(*)")
      .eq("teacher_id", userId)
      .order("sort_order", { ascending: true })
      .order("sort_order", { foreignTable: "materials", ascending: true });

    if (error) throw new Error(error.message);
    return data as LessonWithMaterials[];
  });

export const createLessonFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: any) => d)
  .handler(async ({ data, context }): Promise<Lesson> => {
    requireTeacher(context.role);
    const { supabase, userId } = context;
    const { data: newLesson, error } = await supabase
      .from("lessons")
      .insert({ ...data, teacher_id: userId })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return newLesson as Lesson;
  });

export const updateLessonFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string; updates: Partial<Lesson> }) => d)
  .handler(async ({ data, context }): Promise<Lesson> => {
    requireTeacher(context.role);
    const { supabase, userId } = context;
    const { data: lesson, error } = await supabase
      .from("lessons")
      .update(data.updates)
      .eq("id", data.id)
      .eq("teacher_id", userId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return lesson as Lesson;
  });

export const deleteLessonFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }): Promise<void> => {
    requireTeacher(context.role);
    const { supabase, userId } = context;
    const { error } = await supabase
      .from("lessons")
      .delete()
      .eq("id", data.id)
      .eq("teacher_id", userId);

    if (error) throw new Error(error.message);
  });

export const publishLessonFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string; published: boolean }) => d)
  .handler(async ({ data, context }): Promise<void> => {
    requireTeacher(context.role);
    const { supabase, userId } = context;
    const { error } = await supabase
      .from("lessons")
      .update({ published: data.published })
      .eq("id", data.id)
      .eq("teacher_id", userId);

    if (error) throw new Error(error.message);
  });

export const addMaterialFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: any) => d)
  .handler(async ({ data, context }): Promise<LessonMaterial> => {
    requireTeacher(context.role);
    const { supabase } = context;

    // Verify the target lesson belongs to this teacher before attaching material,
    // otherwise a teacher could add materials to another teacher's lesson.
    const { data: lesson } = await supabase
      .from("lessons")
      .select("teacher_id")
      .eq("id", data.lesson_id)
      .single();
    if (!lesson) throw new Error("Lesson not found");
    if (lesson.teacher_id !== context.userId) throw new Error("Unauthorized");

    const { data: newMat, error } = await supabase
      .from("lesson_materials")
      .insert(data)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return newMat as LessonMaterial;
  });

export const deleteMaterialFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }): Promise<void> => {
    requireTeacher(context.role);
    const { supabase } = context;

    // Verify ownership
    const { data: mat } = await supabase
      .from("lesson_materials")
      .select("lesson_id")
      .eq("id", data.id)
      .single();
    if (!mat) throw new Error("Material not found");
    const { data: lesson } = await supabase
      .from("lessons")
      .select("teacher_id")
      .eq("id", mat.lesson_id)
      .single();
    if (lesson?.teacher_id !== context.userId) throw new Error("Unauthorized");

    const { error } = await supabase.from("lesson_materials").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
  });

export const uploadContentFileFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: FormData) => d)
  .handler(
    async ({ context, data }): Promise<{ url: string; storagePath: string; mimeType: string }> => {
      requireTeacher(context.role);
      const { supabase, userId } = context;

      const formData = data;
      const file = formData.get("file") as File;
      const lessonId = formData.get("lessonId") as string;

      if (!file || !lessonId) throw new Error("Missing file or lessonId");
      if (file.size > 52428800) throw new Error("File exceeds 50MB");

      const ext = file.name.split(".").pop() || "bin";
      const fileName = `${userId}/lessons/${lessonId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;

      const { data: uploadData, error } = await supabase.storage
        .from("content")
        .upload(fileName, file, { contentType: file.type });

      if (error) throw new Error(`Upload failed: ${error.message}`);

      const { data: publicUrlData } = supabase.storage
        .from("content")
        .getPublicUrl(uploadData.path);

      return { url: publicUrlData.publicUrl, storagePath: uploadData.path, mimeType: file.type };
    },
  );

export function normalizeEmbedUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtube.com") && parsed.searchParams.has("v")) {
      return `https://www.youtube.com/embed/${parsed.searchParams.get("v")}`;
    }
    if (parsed.hostname === "youtu.be") {
      return `https://www.youtube.com/embed${parsed.pathname}`;
    }
    if (parsed.hostname.includes("vimeo.com")) {
      return `https://player.vimeo.com/video${parsed.pathname}`;
    }
    return url;
  } catch (e) {
    return url;
  }
}
