import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Dumbbell,
  ExternalLink,
  Flame,
  Sparkles,
  Target,
  Trophy,
  Video,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { MathBlock } from "@/components/math";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { LESSONS, useWeeklyActivity, useTopicMastery } from "@/lib/student-data";
import { type ZoomMeeting } from "@/lib/meetings-store";
import { useClasses } from "@/lib/teacher-data";
import { useState } from "react";
import { History } from "lucide-react";

export const Route = createFileRoute("/student/")({
  head: () => ({
    meta: [
      { title: "MathGenius AI — Espace élève" },
      { name: "description", content: "Ta série, tes XP, ton activité et ta prochaine leçon." },
    ],
  }),
  component: StudentOverview,
});

function StudentOverview() {
  const { user } = useAuth();
  const { t } = useI18n();
  const classes = useClasses();
  const weeklyActivity = useWeeklyActivity();
  const weeklyXp = weeklyActivity.reduce((s, d) => s + d.xp, 0);
  const inProgress = LESSONS.filter((l: any) => l.progress > 0 && l.progress < 1);
  const nextLesson = inProgress[0] ?? LESSONS.find((l: any) => l.progress === 0) ?? LESSONS[0];
  const maxXp = weeklyActivity.length ? Math.max(...weeklyActivity.map((d: any) => d.xp)) : 100;
  const topicMastery = useTopicMastery();
  const upcomingMeetings: any[] = [];

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          {t("overview.tag")}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          {t("overview.welcome", { name: user?.displayName ?? "" })}
        </h1>
        <p className="mt-2 text-muted-foreground">{t("overview.subtitle")}</p>
      </motion.div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Flame}
          label={t("overview.stat.streak")}
          value="7"
          suffix={t("overview.stat.streak.suffix")}
          tone="gold"
        />
        <StatCard icon={Trophy} label={t("overview.stat.xp")} value="1,600" tone="primary" />
        <StatCard
          icon={Target}
          label={t("overview.stat.weekly")}
          value={weeklyXp.toLocaleString()}
          tone="success"
        />
        <StatCard
          icon={BookOpen}
          label={t("overview.stat.lessons")}
          value={String(LESSONS.filter((l: any) => l.progress === 1).length)}
          suffix={`/ ${LESSONS.length}`}
          tone="primary"
        />
      </div>

      {upcomingMeetings.length > 0 && (
        <Card className="mt-8 border-primary/30 bg-surface/60">
          <CardHeader>
            <div className="flex items-start gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary">
                <Video className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="font-display">{t("student.meetings.title")}</CardTitle>
                <CardDescription>{t("student.meetings.desc")}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingMeetings.map((m) => {
              const d = new Date(m.startsAt);
              const when = d.toLocaleString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });
              const revisions = m.revisions ?? [];
              const showHistoryToStudent = m.historyPublic && revisions.length > 0;
              return (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center gap-3 rounded-lg border border-border/60 bg-background/40 p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold">{m.title}</p>
                      {revisions.length > 0 && (
                        <Badge variant="secondary" className="text-[10px]">
                          {t("student.meetings.edited.badge")}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {m.className} · {when} · {m.durationMin} {t("student.meetings.min")}
                    </p>
                    {showHistoryToStudent && <StudentMeetingHistory meeting={m} />}
                  </div>
                  <Button asChild size="sm" className="gap-1.5">
                    <a href={m.zoomUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="h-3.5 w-3.5" />
                      {t("student.meetings.join")}
                    </a>
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <Card className="border-primary/30 bg-surface/60 shadow-glow lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-primary">
                  {t("overview.pickup")}
                </p>
                <CardTitle className="mt-1 font-display text-2xl">{nextLesson.title}</CardTitle>
                <CardDescription className="mt-1">{nextLesson.summary}</CardDescription>
              </div>
              <Badge variant="secondary" className="shrink-0">
                {t(`topic.${nextLesson.topic}`)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <MathBlock tex={nextLesson.tex} />
            <div className="mt-4 flex items-center gap-3">
              <Progress value={nextLesson.progress * 100} className="h-2 flex-1" />
              <span className="text-xs text-muted-foreground">
                {Math.round(nextLesson.progress * 100)}%
              </span>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button asChild>
                <Link to="/student/lessons">
                  {t("overview.continue")} <ArrowRight className="ms-1 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/student/tutor">
                  <Sparkles className="me-1 h-4 w-4" /> {t("overview.ask_tutor")}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display">{t("overview.week")}</CardTitle>
            <CardDescription>{t("overview.week.desc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-40 items-end justify-between gap-2">
              {weeklyActivity.length === 0 && (
                <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  Aucune activité cette semaine.
                </p>
              )}
              {weeklyActivity.map((d) => (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex h-32 w-full items-end">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-primary/60 to-primary transition-all"
                      style={{ height: `${(d.xp / maxXp) * 100}%` }}
                      title={`${d.xp} XP`}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-muted-foreground">{d.day}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display">{t("overview.mastery.title")}</CardTitle>
            <CardDescription>{t("overview.mastery.desc")}</CardDescription>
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

        <Card className="border-gold/30 bg-gradient-to-br from-surface/80 to-gold/5">
          <CardHeader>
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-gold/15 text-gold ring-1 ring-gold/30">
              <Dumbbell className="h-5 w-5" />
            </div>
            <CardTitle className="font-display">{t("overview.daily.title")}</CardTitle>
            <CardDescription>{t("overview.daily.desc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/student/practice">{t("overview.daily.start")}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  suffix,
  tone = "primary",
}: {
  icon: typeof Flame;
  label: string;
  value: string;
  suffix?: string;
  tone?: "primary" | "gold" | "success";
}) {
  const toneClasses =
    tone === "gold"
      ? "bg-gold/15 text-gold ring-gold/30"
      : tone === "success"
        ? "bg-success/15 text-success ring-success/30"
        : "bg-primary/15 text-primary ring-primary/30";
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className={`grid h-10 w-10 place-items-center rounded-lg ring-1 ${toneClasses}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-0.5 font-display text-2xl font-bold">
            {value}
            {suffix && (
              <span className="ms-1 text-sm font-normal text-muted-foreground">{suffix}</span>
            )}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function StudentMeetingHistory({ meeting }: { meeting: ZoomMeeting }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const revisions = meeting.revisions ?? [];
  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <History className="h-3.5 w-3.5" />
        {open ? t("student.meetings.history.hide") : t("student.meetings.history.show")}
        <span className="text-muted-foreground">
          · {t("student.meetings.history.edits", { n: revisions.length })}
        </span>
      </button>
      {open && (
        <ol className="mt-2 space-y-2 border-l border-border/60 pl-3">
          {revisions.map((rev) => (
            <li key={rev.id} className="text-xs">
              <p className="text-muted-foreground">
                {new Date(rev.ts).toLocaleString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
              <ul className="mt-1 space-y-0.5">
                {rev.changes.map((c, idx) => (
                  <li key={idx} className="text-foreground/80">
                    <span className="font-medium">
                      {t(`teacher.meetings.history.field.${c.field}`)}:
                    </span>{" "}
                    <span className="text-muted-foreground line-through">{c.from || "—"}</span>
                    {" → "}
                    <span>{c.to || "—"}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
