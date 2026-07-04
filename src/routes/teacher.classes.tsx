import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowUpRight, Flame, TrendingUp, Users } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CLASSES, STUDENTS } from "@/lib/teacher-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/teacher/classes")({
  head: () => ({ meta: [{ title: "Classes — MathGenius AI" }] }),
  component: ClassesPage,
});

function ClassesPage() {
  const [selectedId, setSelectedId] = useState(CLASSES[0].id);
  const selected = CLASSES.find((c) => c.id === selectedId)!;
  const roster = STUDENTS.filter((s) => s.className === selected.name);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Classes</p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Your classrooms</h1>
        <p className="mt-2 text-muted-foreground">Pick a class to inspect roster health and momentum.</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CLASSES.map((c, i) => {
          const active = c.id === selectedId;
          return (
            <motion.button
              key={c.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelectedId(c.id)}
              className={cn(
                "group rounded-xl border p-5 text-left transition-all",
                active
                  ? "border-primary/50 bg-primary/5 shadow-glow"
                  : "border-border bg-surface/40 hover:border-primary/40 hover:bg-surface/70",
              )}
            >
              <div className="flex items-start justify-between">
                <Badge variant="outline" className="text-[10px]">{c.grade}</Badge>
                <ArrowUpRight className={cn("h-4 w-4 transition-transform", active ? "text-primary" : "text-muted-foreground group-hover:translate-x-0.5")} />
              </div>
              <p className="mt-3 font-display text-base font-semibold">{c.name}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-display text-2xl font-bold">{c.avgMastery}%</span>
                <span className="text-xs text-muted-foreground">avg mastery</span>
              </div>
              <div className="mt-3 flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {c.studentCount}</span>
                <span className="flex items-center gap-1"><Flame className="h-3 w-3" /> {c.activeStreaks}</span>
                <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3" /> {c.weeklyXp.toLocaleString()} XP</span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Roster */}
      <Card className="mt-8">
        <CardHeader>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <CardTitle className="font-display">{selected.name}</CardTitle>
              <CardDescription>{roster.length} students in this section</CardDescription>
            </div>
            <Button size="sm" variant="outline" onClick={() => toast.success("Roster export coming soon")}>
              Export roster
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {roster.length === 0 ? (
            <p className="text-sm text-muted-foreground">No students in the demo dataset for this class yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="pb-2 pr-4 font-medium">Student</th>
                    <th className="pb-2 pr-4 font-medium">Mastery</th>
                    <th className="pb-2 pr-4 font-medium">Streak</th>
                    <th className="pb-2 pr-4 font-medium">Last active</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {roster.map((s) => (
                    <tr key={s.id} className="border-b border-border/40 last:border-0">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                            {initials(s.name)}
                          </div>
                          <span className="font-medium">{s.name}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <Progress value={s.mastery} className="h-1.5 w-24" />
                          <span className="font-mono text-xs">{s.mastery}%</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <span className="inline-flex items-center gap-1 font-mono text-xs">
                          <Flame className={cn("h-3 w-3", s.streak > 0 ? "text-gold" : "text-muted-foreground")} />
                          {s.streak}d
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">{s.lastActive}</td>
                      <td className="py-3">
                        {s.atRisk ? (
                          <Badge variant="outline" className="border-destructive/50 text-destructive">At risk</Badge>
                        ) : (
                          <Badge variant="outline" className="border-success/50 text-success">On track</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}
