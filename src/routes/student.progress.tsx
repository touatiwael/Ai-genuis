import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ACHIEVEMENTS, TOPIC_MASTERY, WEEKLY_ACTIVITY } from "@/lib/student-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/student/progress")({
  head: () => ({
    meta: [{ title: "Progress — MathGenius AI" }],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  const weeklyXp = WEEKLY_ACTIVITY.reduce((s, d) => s + d.xp, 0);
  const weeklyMinutes = WEEKLY_ACTIVITY.reduce((s, d) => s + d.minutes, 0);
  const maxXp = Math.max(...WEEKLY_ACTIVITY.map((d) => d.xp));
  const level = 4;
  const levelXp = 1600;
  const nextLevelAt = 2000;
  const levelPct = (levelXp / nextLevelAt) * 100;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Progress</p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Your journey</h1>
        <p className="mt-2 text-muted-foreground">Track your XP, mastery, and unlocked achievements.</p>
      </div>

      {/* Level card */}
      <Card className="mt-6 border-primary/30 bg-gradient-to-br from-surface to-primary/10 shadow-glow">
        <CardContent className="flex flex-wrap items-center justify-between gap-6 p-6">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-glow">
              <span className="font-display text-2xl font-bold">L{level}</span>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-primary">Current level</p>
              <h2 className="font-display text-2xl font-bold">Apprentice Analyst</h2>
              <p className="text-sm text-muted-foreground">
                {nextLevelAt - levelXp} XP to level {level + 1}
              </p>
            </div>
          </div>
          <div className="min-w-[200px] flex-1 sm:max-w-md">
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-mono">{levelXp} XP</span>
              <span className="font-mono text-muted-foreground">{nextLevelAt} XP</span>
            </div>
            <Progress value={levelPct} className="h-3" />
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Weekly */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <CardTitle className="font-display">Weekly activity</CardTitle>
                <CardDescription>{weeklyXp} XP · {weeklyMinutes} minutes this week</CardDescription>
              </div>
              <Badge variant="secondary">7-day streak 🔥</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex h-56 items-end justify-between gap-3">
              {WEEKLY_ACTIVITY.map((d, i) => (
                <motion.div
                  key={d.day}
                  initial={{ height: 0 }}
                  animate={{ height: "100%" }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                  className="flex flex-1 flex-col items-center gap-2"
                >
                  <div className="relative flex h-48 w-full items-end">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-primary/50 to-primary"
                      style={{ height: `${(d.xp / maxXp) * 100}%` }}
                    />
                    <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-mono text-muted-foreground">
                      {d.xp}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">{d.day}</span>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Mastery */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">Topic mastery</CardTitle>
            <CardDescription>Skill depth per subject.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {TOPIC_MASTERY.map((t) => (
              <div key={t.topic}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium">{t.topic}</span>
                  <span className="font-mono text-xs text-muted-foreground">{t.mastery}%</span>
                </div>
                <Progress value={t.mastery} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Achievements */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="font-display">Achievements</CardTitle>
          <CardDescription>
            {ACHIEVEMENTS.filter((a) => a.earned).length} of {ACHIEVEMENTS.length} unlocked
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {ACHIEVEMENTS.map((a) => (
              <div
                key={a.id}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all",
                  a.earned
                    ? "border-gold/40 bg-gradient-to-br from-surface to-gold/10 shadow-glow"
                    : "border-border bg-surface/40 opacity-60",
                )}
              >
                <span className={cn("text-3xl", !a.earned && "grayscale")}>{a.icon}</span>
                <span className="text-xs font-medium">{a.label}</span>
                {a.earned ? (
                  <Badge variant="secondary" className="text-[10px]">Earned</Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px]">Locked</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
