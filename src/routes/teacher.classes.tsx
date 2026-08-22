import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowUpRight, Flame, TrendingUp, Users } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useI18n } from "@/lib/i18n";
import { useClasses, useStudents } from "@/lib/teacher-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/teacher/classes")({
  head: () => ({ meta: [{ title: "MathGenius AI — Classes" }] }),
  component: ClassesPage,
});

function ClassesPage() {
  const { t } = useI18n();
  const classes = useClasses();
  const students = useStudents();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Default to first class if not set
  if (classes.length > 0 && selectedId === null) {
    setSelectedId(classes[0].id);
  }

  const selected = classes.find((c) => c.id === selectedId) || null;
  const roster = selected ? students.filter((s) => s.className === selected.name) : [];

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          {t("teacher.classes.tag")}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          {t("teacher.classes.title")}
        </h1>
        <p className="mt-2 text-muted-foreground">{t("teacher.classes.subtitle")}</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {classes.length === 0 && (
          <p className="col-span-full text-sm text-muted-foreground">
            Aucune classe pour le moment.
          </p>
        )}
        {classes.map((c, i) => {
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
                <Badge variant="outline" className="text-[10px]">
                  {c.grade}
                </Badge>
                <ArrowUpRight
                  className={cn(
                    "h-4 w-4 transition-transform",
                    active ? "text-primary" : "text-muted-foreground group-hover:translate-x-0.5",
                  )}
                />
              </div>
              <p className="mt-3 font-display text-base font-semibold">{c.name}</p>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-display text-2xl font-bold">{c.avgMastery}%</span>
                <span className="text-xs text-muted-foreground">
                  {t("teacher.classes.avg_mastery")}
                </span>
              </div>
              <div className="mt-3 flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" /> {c.studentCount}
                </span>
                <span className="flex items-center gap-1">
                  <Flame className="h-3 w-3" /> {c.activeStreaks}
                </span>
                <span className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> {c.weeklyXp.toLocaleString()} XP
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {selected ? (
        <div className="mt-8">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold">{selected.name}</h2>
              <p className="text-sm text-muted-foreground">
                {t("teacher.classes.roster", { n: roster.length })}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="shadow-glow"
              onClick={() => toast.info("Export CSV à venir.")}
            >
              {t("teacher.classes.export")}
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/60 bg-surface/50 text-left text-muted-foreground">
                      <th className="px-4 py-3 font-medium">
                        {t("teacher.classes.table.student")}
                      </th>
                      <th className="px-4 py-3 font-medium">
                        {t("teacher.classes.table.mastery")}
                      </th>
                      <th className="px-4 py-3 font-medium">{t("teacher.classes.table.streak")}</th>
                      <th className="px-4 py-3 font-medium">
                        {t("teacher.classes.table.last_active")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {roster.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                          Aucun élève dans cette classe.
                        </td>
                      </tr>
                    )}
                    {roster.map((s) => (
                      <tr key={s.id} className="border-b border-border/40 last:border-0">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                              {initials(s.name)}
                            </div>
                            <span className="font-medium">{s.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Progress value={s.mastery} className="h-1.5 w-24" />
                            <span className="font-mono text-xs">{s.mastery}%</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 font-mono text-xs">
                            <Flame
                              className={cn(
                                "h-3 w-3",
                                s.streak > 0 ? "text-gold" : "text-muted-foreground",
                              )}
                            />
                            {s.streak}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-muted-foreground">{s.lastActive}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="mt-8 text-center text-muted-foreground">
          Veuillez sélectionner une classe.
        </div>
      )}
    </div>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
