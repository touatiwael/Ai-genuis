import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Dumbbell, Flame, Sparkles, Target, Trophy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { MathBlock } from "@/components/math";
import { useAuth } from "@/lib/auth";
import { LESSONS, TOPIC_MASTERY, WEEKLY_ACTIVITY } from "@/lib/student-data";

export const Route = createFileRoute("/student/")({
  head: () => ({
    meta: [
      { title: "Student Overview — MathGenius AI" },
      { name: "description", content: "Your streak, XP, weekly activity, and next best lesson." },
    ],
  }),
  component: StudentOverview,
});

function StudentOverview() {
  const { user } = useAuth();
  const weeklyXp = WEEKLY_ACTIVITY.reduce((s, d) => s + d.xp, 0);
  const inProgress = LESSONS.filter((l) => l.progress > 0 && l.progress < 1);
  const nextLesson = inProgress[0] ?? LESSONS.find((l) => l.progress === 0) ?? LESSONS[0];
  const maxXp = Math.max(...WEEKLY_ACTIVITY.map((d) => d.xp));

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Overview</p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          Welcome back, {user?.displayName} 👋
        </h1>
        <p className="mt-2 text-muted-foreground">
          You&apos;re on a 7-day streak. Keep the momentum going with a 15-minute session.
        </p>
      </motion.div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Flame} label="Current streak" value="7" suffix="days" tone="gold" />
        <StatCard icon={Trophy} label="Total XP" value="1,600" tone="primary" />
        <StatCard icon={Target} label="Weekly XP" value={weeklyXp.toLocaleString()} tone="success" />
        <StatCard icon={BookOpen} label="Lessons complete" value={String(LESSONS.filter((l) => l.progress === 1).length)} suffix={`/ ${LESSONS.length}`} tone="primary" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Continue learning */}
        <Card className="border-primary/30 bg-surface/60 shadow-glow lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-xs uppercase tracking-widest text-primary">Pick up where you left off</p>
                <CardTitle className="mt-1 font-display text-2xl">{nextLesson.title}</CardTitle>
                <CardDescription className="mt-1">{nextLesson.summary}</CardDescription>
              </div>
              <Badge variant="secondary" className="shrink-0">{nextLesson.topic}</Badge>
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
                  Continue lesson <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/student/tutor">
                  <Sparkles className="mr-1 h-4 w-4" /> Ask the AI tutor
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Weekly activity */}
        <Card>
          <CardHeader>
            <CardTitle className="font-display">This week</CardTitle>
            <CardDescription>XP earned per day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-40 items-end justify-between gap-2">
              {WEEKLY_ACTIVITY.map((d) => (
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

      {/* Topic mastery + quick practice */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display">Topic mastery</CardTitle>
            <CardDescription>Where you shine, and where to focus next.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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

        <Card className="border-gold/30 bg-gradient-to-br from-surface/80 to-gold/5">
          <CardHeader>
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-gold/15 text-gold ring-1 ring-gold/30">
              <Dumbbell className="h-5 w-5" />
            </div>
            <CardTitle className="font-display">Daily practice</CardTitle>
            <CardDescription>5 problems calibrated to your level. Earn up to 100 XP.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/student/practice">Start practice set</Link>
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
            {suffix && <span className="ml-1 text-sm font-normal text-muted-foreground">{suffix}</span>}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
