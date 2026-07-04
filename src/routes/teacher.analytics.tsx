import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CLASSES, CLASS_TREND, STUDENTS, TOPIC_BREAKDOWN } from "@/lib/teacher-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/teacher/analytics")({
  head: () => ({ meta: [{ title: "Analytics — MathGenius AI" }] }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const totalStudents = CLASSES.reduce((s, c) => s + c.studentCount, 0);
  const avgMastery = Math.round(CLASSES.reduce((s, c) => s + c.avgMastery, 0) / CLASSES.length);
  const totalXp = CLASSES.reduce((s, c) => s + c.weeklyXp, 0);
  const atRisk = STUDENTS.filter((s) => s.atRisk).length;
  const trendMax = Math.max(...CLASS_TREND.map((t) => t.mastery));
  const trendMin = Math.min(...CLASS_TREND.map((t) => t.mastery));

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Analytics</p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Classroom analytics</h1>
        <p className="mt-2 text-muted-foreground">Six-week momentum, topic gaps, and engagement.</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Total students" value={String(totalStudents)} delta="+6 this term" tone="primary" />
        <MetricCard label="Avg mastery" value={`${avgMastery}%`} delta="+9pp vs. W1" tone="success" />
        <MetricCard label="Weekly XP" value={totalXp.toLocaleString()} delta="+18%" tone="gold" />
        <MetricCard label="At risk" value={String(atRisk)} delta="-2 vs. last week" tone="success" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Mastery trend */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display">Mastery trend</CardTitle>
            <CardDescription>Rolling class average over the last 6 weeks.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative h-64">
              <TrendChart data={CLASS_TREND} min={trendMin - 5} max={trendMax + 5} />
            </div>
          </CardContent>
        </Card>

        {/* Topic gaps */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Topic gaps</CardTitle>
            <CardDescription>Where to focus reteach next.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {TOPIC_BREAKDOWN.map((t) => (
              <div key={t.topic}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium">{t.topic}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {t.mastery}% <span className="text-destructive">/ gap {t.gap}%</span>
                  </span>
                </div>
                <div className="relative h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-primary" style={{ width: `${t.mastery}%` }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Per-class breakdown */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="font-display">Per-class breakdown</CardTitle>
          <CardDescription>Compare mastery, engagement, and momentum side-by-side.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Class</th>
                  <th className="pb-2 pr-4 font-medium">Students</th>
                  <th className="pb-2 pr-4 font-medium">Mastery</th>
                  <th className="pb-2 pr-4 font-medium">Active streaks</th>
                  <th className="pb-2 pr-4 font-medium">Weekly XP</th>
                  <th className="pb-2 font-medium">Momentum</th>
                </tr>
              </thead>
              <tbody>
                {CLASSES.map((c) => {
                  const streakPct = Math.round((c.activeStreaks / c.studentCount) * 100);
                  return (
                    <tr key={c.id} className="border-b border-border/40 last:border-0">
                      <td className="py-3 pr-4">
                        <p className="font-medium">{c.name}</p>
                        <p className="text-xs text-muted-foreground">Grade {c.grade}</p>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs">{c.studentCount}</td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <Progress value={c.avgMastery} className="h-1.5 w-24" />
                          <span className="font-mono text-xs">{c.avgMastery}%</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs">{c.activeStreaks} <span className="text-muted-foreground">({streakPct}%)</span></td>
                      <td className="py-3 pr-4 font-mono text-xs">{c.weeklyXp.toLocaleString()}</td>
                      <td className="py-3">
                        <Badge variant="outline" className={cn(c.avgMastery >= 70 ? "border-success/50 text-success" : "border-gold/50 text-gold")}>
                          {c.avgMastery >= 70 ? "Strong" : "Building"}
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

function MetricCard({ label, value, delta, tone }: { label: string; value: string; delta: string; tone: "primary" | "gold" | "success" }) {
  const color = tone === "gold" ? "text-gold" : tone === "success" ? "text-success" : "text-primary";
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

function TrendChart({ data, min, max }: { data: { week: string; mastery: number }[]; min: number; max: number }) {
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
        return <line key={i} x1={pad} x2={W - pad} y1={yy} y2={yy} stroke="oklch(1 0 0 / 0.08)" strokeDasharray="2 4" />;
      })}
      <motion.path d={area} fill="url(#mgArea)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} />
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
          <text x={p[0]} y={p[1] - 10} textAnchor="middle" className="fill-current text-[10px] font-mono text-muted-foreground">
            {data[i].mastery}%
          </text>
          <text x={p[0]} y={H - 6} textAnchor="middle" className="fill-current text-[10px] text-muted-foreground">
            {data[i].week}
          </text>
        </g>
      ))}
    </svg>
  );
}
