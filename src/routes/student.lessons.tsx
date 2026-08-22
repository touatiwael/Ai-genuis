import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  PlayCircle,
  Video,
  FileText,
  Image as ImageIcon,
  Download,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { queryKeys } from "@/lib/query-keys";
import {
  listPublishedLessonsFn,
  type LessonWithMaterials,
  type LessonMaterial,
} from "@/lib/content";
import { toast } from "sonner";

export const Route = createFileRoute("/student/lessons")({
  head: () => ({
    meta: [{ title: "MathGenius AI — Leçons" }],
  }),
  component: LessonsPage,
});

function LessonsPage() {
  const { t } = useI18n();
  const [filter, setFilter] = useState<string>("all");
  const [selectedLesson, setSelectedLesson] = useState<LessonWithMaterials | null>(null);

  const { data: lessons = [], isLoading } = useQuery({
    queryKey: queryKeys.student.lessons,
    queryFn: () => listPublishedLessonsFn(),
  });

  const topics = useMemo(() => {
    const set = new Set<string>();
    lessons.forEach((l) => l.topic && set.add(l.topic));
    return Array.from(set);
  }, [lessons]);

  const filtered = filter === "all" ? lessons : lessons.filter((l) => l.topic === filter);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          {t("lessons.tag")}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">{t("lessons.title")}</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">{t("lessons.subtitle")}</p>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v)} className="mt-6">
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="all">{t("lessons.filter.all")}</TabsTrigger>
          {topics.map((topic) => (
            <TabsTrigger key={topic} value={topic}>
              {t(`topic.${topic}`) || topic}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {isLoading ? (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            <Loader2 className="mx-auto h-6 w-6 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground rounded-xl border border-dashed border-border/60 bg-surface/30">
            {t("lessons.empty", { defaultValue: "No lessons available." })}
          </div>
        ) : (
          filtered.map((lesson, i) => (
            <motion.div
              key={lesson.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.04 }}
            >
              <Card className="flex h-full flex-col transition-shadow hover:shadow-glow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {lesson.topic && (
                          <Badge variant="secondary">
                            {t(`topic.${lesson.topic}`) || lesson.topic}
                          </Badge>
                        )}
                        {lesson.level && (
                          <Badge variant="outline" className="text-xs">
                            {lesson.level}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="mt-2 font-display">{lesson.title}</CardTitle>
                    </div>
                  </div>
                  <CardDescription>{lesson.description}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-end gap-4">
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1" title="Videos">
                      <Video className="h-3.5 w-3.5" />{" "}
                      {lesson.materials.filter((m) => m.kind === "video").length}
                    </span>
                    <span className="flex items-center gap-1" title="PDFs">
                      <FileText className="h-3.5 w-3.5" />{" "}
                      {lesson.materials.filter((m) => m.kind === "pdf").length}
                    </span>
                    <span className="flex items-center gap-1" title="Images">
                      <ImageIcon className="h-3.5 w-3.5" />{" "}
                      {lesson.materials.filter((m) => m.kind === "image").length}
                    </span>
                  </div>
                  <Button className="mt-4 w-full" onClick={() => setSelectedLesson(lesson)}>
                    <PlayCircle className="me-2 h-4 w-4" />
                    {t("lessons.action.start", { defaultValue: "Open Lesson" })}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      <Dialog open={!!selectedLesson} onOpenChange={(open) => !open && setSelectedLesson(null)}>
        <DialogContent className="max-w-4xl w-full h-[85vh] flex flex-col gap-0 p-0 overflow-hidden">
          {selectedLesson && (
            <>
              <DialogHeader className="p-4 border-b border-border/60 bg-surface/50">
                <DialogTitle className="font-display text-xl">{selectedLesson.title}</DialogTitle>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {selectedLesson.topic && <Badge variant="outline">{selectedLesson.topic}</Badge>}
                  <span>{selectedLesson.description}</span>
                </div>
              </DialogHeader>
              <div className="flex-1 overflow-y-auto p-4 space-y-8 bg-background">
                {selectedLesson.materials.length === 0 ? (
                  <p className="text-center text-muted-foreground mt-8">
                    No materials inside this lesson.
                  </p>
                ) : (
                  selectedLesson.materials.map((mat) => (
                    <MaterialViewer key={mat.id} material={mat} />
                  ))
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MaterialViewer({ material }: { material: LessonMaterial }) {
  if (material.kind === "video") {
    return (
      <div className="rounded-xl overflow-hidden bg-black aspect-video ring-1 ring-border shadow-md">
        <iframe
          src={material.url}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <Card className="bg-surface/30">
      <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
            {material.kind === "pdf" ? (
              <FileText className="h-5 w-5" />
            ) : (
              <ImageIcon className="h-5 w-5" />
            )}
          </div>
          <div>
            <p className="font-medium text-sm">{material.title || "Document"}</p>
            <p className="text-xs text-muted-foreground uppercase">{material.kind}</p>
          </div>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" className="flex-1 sm:flex-none gap-2" asChild>
            <a href={material.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" /> Open
            </a>
          </Button>
          <Button size="sm" className="flex-1 sm:flex-none gap-2" asChild>
            <a href={material.url} download>
              <Download className="h-4 w-4" /> Download
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
