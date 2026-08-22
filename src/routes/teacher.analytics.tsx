import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/lib/i18n";
import { useClasses, useClassTrend, useStudents, useTopicBreakdown } from "@/lib/teacher-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/teacher/analytics")({
  head: () => ({ meta: [{ title: "MathGenius AI — Analyses" }] }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const { t } = useI18n();
  const classes = useClasses();
  const students = useStudents();
  const classTrend = useClassTrend();
  const topicBreakdown = useTopicBreakdown();

  const totalStudents = classes.reduce((s, c) => s + c.studentCount, 0);
  const avgMastery = classes.length
    ? Math.round(classes.reduce((s, c) => s + c.avgMastery, 0) / classes.length)
    : 0;
  const totalXp = classes.reduce((s, c) => s + c.weeklyXp, 0);
  const atRisk = students.filter((s) => s.atRisk).length;
  const trendMax = classTrend.length ? Math.max(...classTrend.map((t) => t.mastery)) : 100;
  const trendMin = classTrend.length ? Math.min(...classTrend.map((t) => t.mastery)) : 0;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          {t("teacher.analytics.tag")}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          {t("teacher.analytics.title")}
        </h1>
        <p className="mt-2 text-muted-foreground">{t("teacher.analytics.subtitle")}</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label={t("teacher.analytics.metric.students")}
          value={String(totalStudents)}
          delta={t("teacher.analytics.metric.students.delta")}
          tone="primary"
        />
        <MetricCard
          label={t("teacher.analytics.metric.mastery")}
          value={`${avgMastery}%`}
          delta={t("teacher.analytics.metric.mastery.delta")}
          tone="success"
        />
        <MetricCard
          label={t("teacher.analytics.metric.xp")}
          value={totalXp.toLocaleString()}
          delta={t("teacher.analytics.metric.xp.delta")}
          tone="gold"
        />
        <MetricCard
          label={t("teacher.analytics.metric.risk")}
          value={String(atRisk)}
          delta={t("teacher.analytics.metric.risk.delta")}
          tone="success"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Mastery trend */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display">{t("teacher.analytics.trend.title")}</CardTitle>
            <CardDescription>{t("teacher.analytics.trend.desc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative h-64">
              {classTrend.length > 0 ? (
                <TrendChart data={classTrend} min={trendMin - 5} max={trendMax + 5} />
              ) : (
                <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  Aucune donnée de tendance pour le moment.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Topic gaps */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">{t("teacher.analytics.gaps.title")}</CardTitle>
            <CardDescription>{t("teacher.analytics.gaps.desc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topicBreakdown.length === 0 && (
              <p className="text-sm text-muted-foreground">Aucune donnée par domaine.</p>
            )}
            {topicBreakdown.map((tb) => (
              <div key={tb.topic}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium">{tb.topic}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {tb.mastery}%{" "}
                    <span className="text-destructive">
                      / {t("teacher.analytics.gaps.gap", { n: tb.gap })}
                    </span>
                  </span>
                </div>
                <div className="relative h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary" style={{ width: `${tb.mastery}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Per-class breakdown */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="font-display">{t("teacher.analytics.per.title")}</CardTitle>
          <CardDescription>{t("teacher.analytics.per.desc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">{t("teacher.analytics.th.class")}</th>
                  <th className="pb-2 pr-4 font-medium">{t("teacher.analytics.th.students")}</th>
                  <th className="pb-2 pr-4 font-medium">{t("teacher.analytics.th.mastery")}</th>
                  <th className="pb-2 pr-4 font-medium">{t("teacher.analytics.th.streaks")}</th>
                  <th className="pb-2 pr-4 font-medium">{t("teacher.analytics.th.xp")}</th>
                  <th className="pb-2 font-medium">{t("teacher.analytics.th.momentum")}</th>
                </tr>
              </thead>
              <tbody>
                {classes.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                      Aucune classe trouvée.
                    </td>
                  </tr>
                )}
                {classes.map((c) => {
                  const streakPct =
                    c.studentCount > 0 ? Math.round((c.activeStreaks / c.studentCount) * 100) : 0;
                  return (
                    <tr key={c.id} className="border-b border-border/40 last:border-0">
                      <td className="py-3 pr-4">
                        <p className="font-medium">{c.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {t("teacher.analytics.grade_label", { g: c.grade })}
                        </p>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs">{c.studentCount}</td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <Progress value={c.avgMastery} className="h-1.5 w-24" />
                          <span className="font-mono text-xs">{c.avgMastery}%</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs">
                        {c.activeStreaks}{" "}
                        <span className="text-muted-foreground">({streakPct}%)</span>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs">{c.weeklyXp.toLocaleString()}</td>
                      <td className="py-3">
                        <Badge
                          variant="outline"
                          className={cn(
                            c.avgMastery >= 70
                              ? "border-success/50 text-success"
                              : "border-gold/50 text-gold",
                          )}
                        >
                          {c.avgMastery >= 70
                            ? t("teacher.analytics.momentum.strong")
                            : t("teacher.analytics.momentum.building")}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({
  label,
  value,
  delta,
  tone,
}: {
  label: string;
  value: string;
  delta: string;
  tone: "primary" | "gold" | "success";
}) {
  const color =
    tone === "gold" ? "text-gold" : tone === "success" ? "text-success" : "text-primary";
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="mt-1 font-display text-3xl font-bold">{value}</p>
        <p className={cn("mt-1 text-xs font-mono", color)}>{delta}</p>
      </CardContent>
    </Card>
  );
}

function TrendChart({
  data,
  min,
  max,
}: {
  data: { week: string; mastery: number }[];
  min: number;
  max: number;
}) {
  const W = 600;
  const H = 220;
  const pad = 24;
  const stepX = (W - pad * 2) / (data.length - 1);
  const y = (v: number) => pad + (H - pad * 2) * (1 - (v - min) / (max - min));
  const points = data.map((d, i) => [pad + i * stepX, y(d.mastery)] as const);
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
  const area = `${path} L ${points[points.length - 1][0]} ${H - pad} L ${points[0][0]} ${H - pad} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full">
      <defs>
        <linearGradient id="mgArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.58 0.22 265)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="oklch(0.58 0.22 265)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => {
        const yy = pad + ((H - pad * 2) * i) / 3;
        return (
          <line
            key={i}
            x1={pad}
            x2={W - pad}
            y1={yy}
            y2={yy}
            stroke="oklch(1 0 0 / 0.08)"
            strokeDasharray="2 4"
          />
        );
      })}
      <motion.path
        d={area}
        fill="url(#mgArea)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      />
      <motion.path
        d={path}
        fill="none"
        stroke="oklch(0.58 0.22 265)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p[0]} cy={p[1]} r="4" fill="oklch(0.58 0.22 265)" />
          <text
            x={p[0]}
            y={p[1] - 10}
            textAnchor="middle"
            className="fill-current text-[10px] font-mono text-muted-foreground"
          >
            {data[i].mastery}%
          </text>
          <text
            x={p[0]}
            y={H - 6}
            textAnchor="middle"
            className="fill-current text-[10px] text-muted-foreground"
          >
            {data[i].week}
          </text>
        </g>
      ))}
    </svg>
  );
}
