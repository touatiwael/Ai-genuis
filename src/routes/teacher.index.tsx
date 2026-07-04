import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowRight, ClipboardList, Flame, TrendingUp, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/lib/auth";
import { ASSIGNMENTS, CLASSES, STUDENTS } from "@/lib/teacher-data";

export const Route = createFileRoute("/teacher/")({
  head: () => ({
    meta: [
      { title: "Teacher Overview — MathGenius AI" },
      { name: "description", content: "Class health, active assignments, and at-risk students at a glance." },
    ],
  }),
  component: TeacherOverview,
});

function TeacherOverview() {
  const { user } = useAuth();
  const totalStudents = CLASSES.reduce((s, c) => s + c.studentCount, 0);
  const avgMastery = Math.round(CLASSES.reduce((s, c) => s + c.avgMastery, 0) / CLASSES.length);
  const activeAssignments = ASSIGNMENTS.filter((a) => a.status === "active").length;
  const gradingQueue = ASSIGNMENTS.filter((a) => a.status === "grading").length;
  const atRisk = STUDENTS.filter((s) => s.atRisk);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Overview</p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          Good to see you, {user?.displayName} 👋
        </h1>
        <p className="mt-2 text-muted-foreground">
          {atRisk.length} students need attention today. Everything else is trending up.
        </p>
      </motion.div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Users} label="Students" value={String(totalStudents)} suffix={`in ${CLASSES.length} classes`} tone="primary" />
        <Stat icon={TrendingUp} label="Avg mastery" value={`${avgMastery}%`} tone="success" />
        <Stat icon={ClipboardList} label="Active assignments" value={String(activeAssignments)} suffix={`${gradingQueue} to grade`} tone="gold" />
        <Stat icon={Flame} label="Class streak" value="16" suffix="days" tone="gold" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Class health */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-baseline justify-between">
              <div>
                <CardTitle className="font-display">Class health</CardTitle>
                <CardDescription>Average mastery per class this week.</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/teacher/classes">
                  View all <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {CLASSES.map((c) => (
              <div key={c.id}>
                <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{c.name}</span>
                    <Badge variant="outline" className="text-[10px]">{c.grade}</Badge>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
                    <span>{c.studentCount} students</span>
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
            <CardTitle className="font-display">Needs attention</CardTitle>
            <CardDescription>Inactive or low-mastery this week.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {atRisk.slice(0, 4).map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-lg border border-border/60 bg-background/40 p-3">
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
              <CardTitle className="font-display">Recent assignments</CardTitle>
              <CardDescription>Submissions rolling in.</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/teacher/assignments">
                Manage all <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {ASSIGNMENTS.slice(0, 4).map((a) => {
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
                      <span>{a.submitted}/{a.total} submitted</span>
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
  const t =
    tone === "gold"
      ? "bg-gold/15 text-gold ring-gold/30"
      : tone === "success"
      ? "bg-success/15 text-success ring-success/30"
      : "bg-primary/15 text-primary ring-primary/30";
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className={`grid h-10 w-10 place-items-center rounded-lg ring-1 ${t}`}>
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
  const map = {
    draft: { label: "Draft", className: "bg-muted text-muted-foreground" },
    active: { label: "Active", className: "bg-primary/15 text-primary ring-1 ring-primary/30" },
    grading: { label: "Grading", className: "bg-gold/15 text-gold ring-1 ring-gold/30" },
    closed: { label: "Closed", className: "bg-success/15 text-success ring-1 ring-success/30" },
  } as const;
  const s = map[status];
  return <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${s.className}`}>{s.label}</span>;
}
