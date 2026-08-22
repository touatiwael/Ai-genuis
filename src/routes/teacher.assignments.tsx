import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { CalendarDays, MoreHorizontal, Plus } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/lib/i18n";
import { useAssignments, type AssignmentStatus } from "@/lib/teacher-data";
import { StatusBadge } from "./teacher.index";
import { toast } from "sonner";

export const Route = createFileRoute("/teacher/assignments")({
  head: () => ({ meta: [{ title: "MathGenius AI — Devoirs" }] }),
  component: AssignmentsPage,
});

type Filter = "all" | AssignmentStatus;

function AssignmentsPage() {
  const { t, lang } = useI18n();
  const assignments = useAssignments();
  const [filter, setFilter] = useState<Filter>("all");
  const filtered = filter === "all" ? assignments : assignments.filter((a) => a.status === filter);
  const localeTag = lang === "tn" ? "ar-TN" : "fr-FR";

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            {t("teacher.assignments.tag")}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">
            {t("teacher.assignments.title")}
          </h1>
          <p className="mt-2 text-muted-foreground">{t("teacher.assignments.subtitle")}</p>
        </div>
        <Button className="gap-2" onClick={() => toast.success(t("teacher.assignments.new.toast"))}>
          <Plus className="h-4 w-4" /> {t("teacher.assignments.new")}
        </Button>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)} className="mt-6">
        <TabsList>
          <TabsTrigger value="all">{t("teacher.assignments.filter.all")}</TabsTrigger>
          <TabsTrigger value="active">{t("teacher.assignments.filter.active")}</TabsTrigger>
          <TabsTrigger value="grading">{t("teacher.assignments.filter.grading")}</TabsTrigger>
          <TabsTrigger value="draft">{t("teacher.assignments.filter.draft")}</TabsTrigger>
          <TabsTrigger value="closed">{t("teacher.assignments.filter.closed")}</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.length === 0 && (
          <p className="col-span-full text-sm text-muted-foreground">Aucun devoir trouvé.</p>
        )}
        {filtered.map((a, i) => {
          const pct = Math.round((a.submitted / a.total) * 100);
          const due = new Date(a.dueDate);
          const dueLabel = due.toLocaleDateString(localeTag, { month: "short", day: "numeric" });
          return (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card className="flex h-full flex-col transition-shadow hover:shadow-glow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">{a.topic}</Badge>
                        <StatusBadge status={a.status} />
                      </div>
                      <p className="mt-2 font-display text-lg font-semibold">{a.title}</p>
                      <p className="text-xs text-muted-foreground">{a.className}</p>
                    </div>
                    <button
                      className="text-muted-foreground hover:text-foreground"
                      aria-label={t("teacher.assignments.more")}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CalendarDays className="h-3.5 w-3.5" />{" "}
                    {t("teacher.assignments.due", { d: dueLabel })}
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-[11px] font-mono">
                      <span className="text-muted-foreground">
                        {t("teacher.overview.submitted", { a: a.submitted, b: a.total })}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                    {typeof a.avgScore === "number" && (
                      <p className="mt-3 text-xs">
                        <span className="text-muted-foreground">
                          {t("teacher.assignments.avg")}
                        </span>{" "}
                        <span className="font-mono font-semibold">{a.avgScore}%</span>
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => toast(t("teacher.assignments.opening", { title: a.title }))}
                    >
                      {t("teacher.assignments.view")}
                    </Button>
                    {a.status === "grading" && (
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => toast.success(t("teacher.assignments.grade.toast"))}
                      >
                        {t("teacher.assignments.grade")}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
