import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/lib/i18n";
import { useAchievements, useTopicMastery, useWeeklyActivity } from "@/lib/student-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/student/progress")({
  head: () => ({
    meta: [{ title: "MathGenius AI — Progression" }],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  const { t } = useI18n();
  const weeklyActivity = useWeeklyActivity();
  const achievements = useAchievements();
  const topicMastery = useTopicMastery();

  const weeklyXp = weeklyActivity.reduce((s, d) => s + d.xp, 0);
  const weeklyMinutes = weeklyActivity.reduce((s, d) => s + d.minutes, 0);
  const maxXp = weeklyActivity.length ? Math.max(...weeklyActivity.map((d) => d.xp)) : 100;
  const level = 4;
  const levelXp = 1600;
  const nextLevelAt = 2000;
  const levelPct = (levelXp / nextLevelAt) * 100;
  const earned = achievements.filter((a) => a.earned).length;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          {t("progress.tag")}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">{t("progress.title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("progress.subtitle")}</p>
      </div>

      <Card className="mt-6 border-primary/30 bg-gradient-to-br from-surface to-primary/10 shadow-glow">
        <CardContent className="flex flex-wrap items-center justify-between gap-6 p-6">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-glow">
              <span className="font-display text-2xl font-bold">L{level}</span>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-primary">
                {t("progress.level.tag")}
              </p>
              <h2 className="font-display text-2xl font-bold">{t("progress.level.name")}</h2>
              <p className="text-sm text-muted-foreground">
                {t("progress.level.to", { n: nextLevelAt - levelXp, lvl: level + 1 })}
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
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <CardTitle className="font-display">{t("progress.weekly.title")}</CardTitle>
                <CardDescription>
                  {t("progress.weekly.desc", { xp: weeklyXp, min: weeklyMinutes })}
                </CardDescription>
              </div>
              <Badge variant="secondary">{t("progress.weekly.streak")}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex h-56 items-end justify-between gap-3">
              {weeklyActivity.length === 0 && (
                <p className="flex w-full items-center justify-center text-sm text-muted-foreground">
                  Aucune activité pour le moment.
                </p>
              )}
              {weeklyActivity.map((d, i) => (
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
                    <span className="absolute -top-5 start-1/2 -translate-x-1/2 text-[10px] font-mono text-muted-foreground">
                      {d.xp}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">{d.day}</span>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">{t("progress.mastery.title")}</CardTitle>
            <CardDescription>{t("progress.mastery.desc")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topicMastery.length === 0 && (
              <p className="text-sm text-muted-foreground">Aucun domaine évalué.</p>
            )}
            {topicMastery.map((tm) => (
              <div key={tm.topic}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium">{t(`topic.${tm.topic}`)}</span>
                  <span className="font-mono text-xs text-muted-foreground">{tm.mastery}%</span>
                </div>
                <Progress value={tm.mastery} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="font-display">{t("progress.ach.title")}</CardTitle>
          <CardDescription>
            {t("progress.ach.desc", { earned, total: achievements.length })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {achievements.length === 0 && (
              <p className="col-span-full text-sm text-muted-foreground">Aucun succès défini.</p>
            )}
            {achievements.map((a) => (
              <div
                key={a.id}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all",
                  a.earned
                    ? "border-gold/40 bg-gradient-to-br from-surface to-gold/10 shadow-glow"
                    : "border-border bg-surface/40 opacity-60",
                )}
              >
                <span className="text-xs font-medium">{a.label}</span>
                {a.earned ? (
                  <Badge variant="secondary" className="text-[10px]">
                    {t("progress.ach.earned")}
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px]">
                    {t("progress.ach.locked")}
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
