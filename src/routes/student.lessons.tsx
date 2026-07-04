import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Clock, PlayCircle } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MathBlock } from "@/components/math";
import { LESSONS, type Lesson } from "@/lib/student-data";
import { toast } from "sonner";

export const Route = createFileRoute("/student/lessons")({
  head: () => ({
    meta: [{ title: "Lessons — MathGenius AI" }],
  }),
  component: LessonsPage,
});

type Filter = "all" | Lesson["topic"];

function LessonsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const filtered = filter === "all" ? LESSONS : LESSONS.filter((l) => l.topic === filter);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Lessons</p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Guided lessons</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Each lesson is a short, Socratic walk-through — you learn by answering, not by watching.
        </p>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)} className="mt-6">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="Algebra">Algebra</TabsTrigger>
          <TabsTrigger value="Geometry">Geometry</TabsTrigger>
          <TabsTrigger value="Calculus">Calculus</TabsTrigger>
          <TabsTrigger value="Probability">Probability</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((lesson, i) => (
          <motion.div
            key={lesson.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.04 }}
          >
            <Card className="flex h-full flex-col transition-shadow hover:shadow-glow">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{lesson.topic}</Badge>
                      <Badge variant="outline" className="text-xs">{lesson.level}</Badge>
                    </div>
                    <CardTitle className="mt-2 font-display">{lesson.title}</CardTitle>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" /> {lesson.minutes}m
                  </div>
                </div>
                <CardDescription>{lesson.summary}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-4">
                <MathBlock tex={lesson.tex} />
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{lesson.progress === 1 ? "Complete" : lesson.progress > 0 ? "In progress" : "Not started"}</span>
                    <span className="font-mono">{Math.round(lesson.progress * 100)}%</span>
                  </div>
                  <Progress value={lesson.progress * 100} className="h-1.5" />
                  <Button
                    className="mt-4 w-full"
                    variant={lesson.progress === 1 ? "outline" : "default"}
                    onClick={() => toast.success(`Opening "${lesson.title}" — coming online soon`)}
                  >
                    <PlayCircle className="mr-2 h-4 w-4" />
                    {lesson.progress === 1 ? "Review" : lesson.progress > 0 ? "Continue" : "Start"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
