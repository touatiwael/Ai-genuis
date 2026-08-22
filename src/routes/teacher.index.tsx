import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, ClipboardList, Flame, TrendingUp, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useAssignments, useClasses, useStudents } from "@/lib/teacher-data";

export const Route = createFileRoute("/teacher/")({
  head: () => ({
    meta: [
      { title: "MathGenius AI — Espace enseignant" },
      {
        name: "description",
        content: "Santé des classes, devoirs actifs, et élèves à risque en un coup d'œil.",
      },
    ],
  }),
  component: TeacherOverview,
});

function TeacherOverview() {
  const { user } = useAuth();
  const { t } = useI18n();
  const classes = useClasses();
  const students = useStudents();
  const assignments = useAssignments();

  const totalStudents = classes.reduce((s, c) => s + c.studentCount, 0);
  const avgMastery = classes.length
    ? Math.round(classes.reduce((s, c) => s + c.avgMastery, 0) / classes.length)
    : 0;
  const activeAssignments = assignments.filter((a) => a.status === "active").length;
  const gradingQueue = assignments.filter((a) => a.status === "grading").length;
  const atRisk = students.filter((s) => s.atRisk);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          {t("teacher.overview.tag")}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          {t("teacher.overview.hello", { name: user?.displayName ?? "" })}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {t("teacher.overview.subtitle", { n: atRisk.length })}
        </p>
      </motion.div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={Users}
          label={t("teacher.overview.stat.students")}
          value={String(totalStudents)}
          suffix={t("teacher.overview.stat.students.suffix", { n: classes.length })}
          tone="primary"
        />
        <Stat
          icon={TrendingUp}
          label={t("teacher.overview.stat.mastery")}
          value={`${avgMastery}%`}
          tone="success"
        />
        <Stat
          icon={ClipboardList}
          label={t("teacher.overview.stat.assignments")}
          value={String(activeAssignments)}
          suffix={t("teacher.overview.stat.assignments.suffix", { n: gradingQueue })}
          tone="gold"
        />
        <Stat
          icon={Flame}
          label={t("teacher.overview.stat.streak")}
          value="16"
          suffix={t("teacher.overview.stat.streak.suffix")}
          tone="gold"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Class health */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-baseline justify-between">
              <div>
                <CardTitle className="font-display">{t("teacher.overview.health.title")}</CardTitle>
                <CardDescription>{t("teacher.overview.health.desc")}</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/teacher/classes">
                  {t("teacher.overview.view_all")} <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {classes.length === 0 && (
              <p className="text-sm text-muted-foreground">Aucune classe pour le moment.</p>
            )}
            {classes.map((c) => (
              <div key={c.id}>
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{c.name}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {c.grade}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
                    <span>
                      {c.studentCount} {t("teacher.overview.students")}
                    </span>
                    <span className="text-foreground">{c.avgMastery}%</span>
                  </div>
                </div>
                <Progress value={c.avgMastery} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* At risk */}
        <Card className="border-destructive/30 bg-gradient-to-br from-surface to-destructive/5">
          <CardHeader>
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-destructive/15 text-destructive ring-1 ring-destructive/30">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <CardTitle className="font-display">{t("teacher.overview.risk.title")}</CardTitle>
            <CardDescription>{t("teacher.overview.risk.desc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {atRisk.length === 0 && (
              <p className="text-sm text-muted-foreground">Aucun élève à risque.</p>
            )}
            {atRisk.slice(0, 4).map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-lg border border-border/60 bg-background/40 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{s.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{s.className}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm text-destructive">{s.mastery}%</p>
                  <p className="text-[10px] text-muted-foreground">{s.lastActive}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent assignments */}
      <Card className="mt-6">
        <CardHeader>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <CardTitle className="font-display">{t("teacher.overview.recent.title")}</CardTitle>
              <CardDescription>{t("teacher.overview.recent.desc")}</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/teacher/assignments">
                {t("teacher.overview.manage_all")} <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {assignments.length === 0 && (
              <p className="col-span-2 text-sm text-muted-foreground">Aucun devoir récent.</p>
            )}
            {assignments.slice(0, 4).map((a) => {
              const pct = Math.round((a.submitted / a.total) * 100);
              return (
                <div key={a.id} className="rounded-lg border border-border/60 bg-surface/40 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{a.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{a.className}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-[11px] font-mono text-muted-foreground">
                      <span>{t("teacher.overview.submitted", { a: a.submitted, b: a.total })}</span>
                      <span>{pct}%</span>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  suffix,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  suffix?: string;
  tone: "primary" | "gold" | "success";
}) {
  const toneCls =
    tone === "gold"
      ? "bg-gold/15 text-gold ring-gold/30"
      : tone === "success"
        ? "bg-success/15 text-success ring-success/30"
        : "bg-primary/15 text-primary ring-primary/30";
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className={`grid h-10 w-10 place-items-center rounded-lg ring-1 ${toneCls}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-0.5 font-display text-2xl font-bold">{value}</p>
          {suffix && <p className="text-[11px] text-muted-foreground">{suffix}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export function StatusBadge({ status }: { status: "draft" | "active" | "grading" | "closed" }) {
  const { t } = useI18n();
  const map = {
    draft: {
      label: t("teacher.assignments.status.draft"),
      className: "bg-muted text-muted-foreground",
    },
    active: {
      label: t("teacher.assignments.status.active"),
      className: "bg-primary/15 text-primary ring-1 ring-primary/30",
    },
    grading: {
      label: t("teacher.assignments.status.grading"),
      className: "bg-gold/15 text-gold ring-1 ring-gold/30",
    },
    closed: {
      label: t("teacher.assignments.status.closed"),
      className: "bg-success/15 text-success ring-1 ring-success/30",
    },
  } as const;
  const s = map[status];
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${s.className}`}
    >
      {s.label}
    </span>
  );
}
