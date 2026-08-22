import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Plus,
  Video,
  FileText,
  Image as ImageIcon,
  Trash2,
  Edit2,
  Loader2,
  Link2,
  Upload,
  GripVertical,
} from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import {
  useTeacherLessonsFn,
  createLessonFn,
  updateLessonFn,
  deleteLessonFn,
  publishLessonFn,
  addMaterialFn,
  deleteMaterialFn,
  uploadContentFileFn,
  normalizeEmbedUrl,
  type LessonWithMaterials,
} from "@/lib/content";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/teacher/content")({
  head: () => ({ meta: [{ title: "MathGenius AI — Content Management" }] }),
  component: ContentPage,
});

function ContentPage() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [selectedLesson, setSelectedLesson] = useState<LessonWithMaterials | null>(null);

  const { data: lessons = [], isLoading } = useQuery({
    queryKey: queryKeys.teacher.lessons,
    queryFn: () => useTeacherLessonsFn(),
  });

  const createLesson = useMutation({
    mutationFn: (data: { title: string; topic: string; level: string; description: string }) =>
      createLessonFn({ data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teacher.lessons });
      toast.success(t("teacher.content.lesson_created", { defaultValue: "Lesson created" }));
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateLesson = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) =>
      updateLessonFn({ data: { id, updates } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teacher.lessons });
      toast.success(t("teacher.content.lesson_updated", { defaultValue: "Lesson updated" }));
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteLesson = useMutation({
    mutationFn: (id: string) => deleteLessonFn({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teacher.lessons });
      toast.success(t("teacher.content.lesson_deleted", { defaultValue: "Lesson deleted" }));
      setSelectedLesson(null);
    },
    onError: (err: any) => toast.error(err.message),
  });

  const publishLesson = useMutation({
    mutationFn: ({ id, published }: { id: string; published: boolean }) =>
      publishLessonFn({ data: { id, published } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teacher.lessons });
    },
    onError: (err: any) => toast.error(err.message),
  });

  if (selectedLesson) {
    return <LessonEditor lesson={selectedLesson} onBack={() => setSelectedLesson(null)} />;
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            {t("teacher.content.tag", { defaultValue: "CONTENT" })}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">
            {t("teacher.content.title", { defaultValue: "Library" })}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {t("teacher.content.subtitle", { defaultValue: "Manage your lessons and materials." })}
          </p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-glow">
              <Plus className="h-4 w-4" />
              {t("teacher.content.new_lesson", { defaultValue: "New Lesson" })}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {t("teacher.content.new_lesson", { defaultValue: "New Lesson" })}
              </DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                createLesson.mutate({
                  title: fd.get("title") as string,
                  topic: fd.get("topic") as string,
                  level: fd.get("level") as string,
                  description: fd.get("description") as string,
                });
                (e.target as HTMLFormElement).reset();
              }}
              className="space-y-4 pt-4"
            >
              <div className="space-y-2">
                <Label>Title</Label>
                <Input name="title" required placeholder="Ex: Derivatives 101" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Topic</Label>
                  <Select name="topic" defaultValue="Calculus">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Algebra">Algebra</SelectItem>
                      <SelectItem value="Geometry">Geometry</SelectItem>
                      <SelectItem value="Calculus">Calculus</SelectItem>
                      <SelectItem value="Probability">Probability</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Level</Label>
                  <Select name="level" defaultValue="Intermediate">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Beginner">Beginner</SelectItem>
                      <SelectItem value="Intermediate">Intermediate</SelectItem>
                      <SelectItem value="Advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input name="description" placeholder="Short description..." />
              </div>
              <Button type="submit" disabled={createLesson.isPending} className="w-full">
                {createLesson.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-8 grid gap-4">
        {isLoading ? (
          <div className="grid place-items-center py-12 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : lessons.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/60 bg-surface/30 p-12 text-center text-muted-foreground">
            No lessons found. Create one to get started.
          </div>
        ) : (
          lessons.map((lesson, i) => (
            <motion.div
              key={lesson.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-border/60 bg-surface/40 p-5 transition hover:border-primary/40 hover:bg-surface/70"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-lg font-bold">{lesson.title}</h3>
                  {!lesson.published && (
                    <Badge variant="secondary" className="text-[10px]">
                      Draft
                    </Badge>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="text-[10px]">
                    {lesson.topic}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {lesson.level}
                  </Badge>
                  <span className="hidden sm:inline">&bull;</span>
                  <div className="flex gap-2">
                    <span className="flex items-center gap-1" title="Videos">
                      <Video className="h-3 w-3" />{" "}
                      {lesson.materials.filter((m) => m.kind === "video").length}
                    </span>
                    <span className="flex items-center gap-1" title="PDFs">
                      <FileText className="h-3 w-3" />{" "}
                      {lesson.materials.filter((m) => m.kind === "pdf").length}
                    </span>
                    <span className="flex items-center gap-1" title="Images">
                      <ImageIcon className="h-3 w-3" />{" "}
                      {lesson.materials.filter((m) => m.kind === "image").length}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground cursor-pointer">Published</Label>
                  <Switch
                    checked={lesson.published}
                    onCheckedChange={(checked) =>
                      publishLesson.mutate({ id: lesson.id, published: checked })
                    }
                  />
                </div>
                <Button variant="outline" size="sm" onClick={() => setSelectedLesson(lesson)}>
                  Edit Materials
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => deleteLesson.mutate(lesson.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

function LessonEditor({ lesson, onBack }: { lesson: LessonWithMaterials; onBack: () => void }) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [addingMaterial, setAddingMaterial] = useState<"video" | "file" | null>(null);
  const [uploading, setUploading] = useState(false);

  const addMat = useMutation({
    mutationFn: (data: any) => addMaterialFn({ data: { ...data, lesson_id: lesson.id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teacher.lessons });
      setAddingMaterial(null);
    },
    onError: (err: any) => toast.error(err.message),
  });

  const delMat = useMutation({
    mutationFn: (id: string) => deleteMaterialFn({ data: { id } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.teacher.lessons }),
    onError: (err: any) => toast.error(err.message),
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, kind: "pdf" | "image") => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const toastId = toast.loading("Uploading file...");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("lessonId", lesson.id);

      const res = await uploadContentFileFn({ data: formData });

      await addMaterialFn({
        data: {
          lesson_id: lesson.id,
          kind,
          title: file.name,
          url: res.url,
          storage_path: res.storagePath,
          mime_type: res.mimeType,
        },
      });

      queryClient.invalidateQueries({ queryKey: queryKeys.teacher.lessons });
      toast.success("Upload complete", { id: toastId });
      setAddingMaterial(null);
    } catch (err: any) {
      toast.error(`Upload failed: ${err.message}`, { id: toastId });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <Button
        variant="ghost"
        size="sm"
        onClick={onBack}
        className="mb-4 text-muted-foreground hover:text-foreground"
      >
        &larr; Back to lessons
      </Button>

      <div className="mb-8 border-b border-border/60 pb-6">
        <h2 className="font-display text-2xl font-bold">{lesson.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{lesson.description}</p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">Materials</h3>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => setAddingMaterial("video")}
            >
              <Link2 className="h-4 w-4" /> Add Video
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => setAddingMaterial("file")}
            >
              <Upload className="h-4 w-4" /> Upload File
            </Button>
          </div>
        </div>

        {addingMaterial === "video" && (
          <Card className="bg-surface/30">
            <CardContent className="p-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const url = fd.get("url") as string;
                  const title = fd.get("title") as string;
                  addMat.mutate({ kind: "video", url: normalizeEmbedUrl(url), title });
                }}
                className="flex items-end gap-2"
              >
                <div className="flex-1 space-y-1">
                  <Label className="text-xs">Video Embed URL (YouTube / Vimeo)</Label>
                  <Input name="url" required placeholder="https://youtube.com/watch?v=..." />
                </div>
                <div className="flex-1 space-y-1">
                  <Label className="text-xs">Title (Optional)</Label>
                  <Input name="title" placeholder="Introduction" />
                </div>
                <Button type="submit" disabled={addMat.isPending}>
                  Add
                </Button>
                <Button type="button" variant="ghost" onClick={() => setAddingMaterial(null)}>
                  Cancel
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {addingMaterial === "file" && (
          <Card className="bg-surface/30">
            <CardContent className="p-4 flex gap-4">
              <div className="flex-1">
                <Label className="text-xs mb-1 block">Upload PDF</Label>
                <Input
                  type="file"
                  accept="application/pdf"
                  disabled={uploading}
                  onChange={(e) => handleUpload(e, "pdf")}
                />
              </div>
              <div className="flex-1">
                <Label className="text-xs mb-1 block">Upload Image</Label>
                <Input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={(e) => handleUpload(e, "image")}
                />
              </div>
              <div className="self-end">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={uploading}
                  onClick={() => setAddingMaterial(null)}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-2">
          {lesson.materials.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/60 bg-surface/20 p-8 text-center text-sm text-muted-foreground">
              No materials added yet.
            </div>
          ) : (
            lesson.materials.map((mat) => (
              <div
                key={mat.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-border/60 bg-surface/40 p-3"
              >
                <div className="flex items-center gap-3">
                  <GripVertical className="h-4 w-4 text-muted-foreground/50 cursor-grab" />
                  <div className="grid h-8 w-8 place-items-center rounded-md bg-primary/10 text-primary">
                    {mat.kind === "video" ? (
                      <Video className="h-4 w-4" />
                    ) : mat.kind === "pdf" ? (
                      <FileText className="h-4 w-4" />
                    ) : (
                      <ImageIcon className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{mat.title || mat.kind.toUpperCase()}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-xs">{mat.url}</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:bg-destructive/10"
                  onClick={() => delMat.mutate(mat.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
