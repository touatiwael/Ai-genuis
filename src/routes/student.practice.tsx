import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ChevronRight, Lightbulb, RotateCcw, XCircle } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MathBlock } from "@/components/math";
import { PRACTICE } from "@/lib/student-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/student/practice")({
  head: () => ({
    meta: [{ title: "Practice — MathGenius AI" }],
  }),
  component: PracticePage,
});

function PracticePage() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const problem = PRACTICE[idx];
  const total = PRACTICE.length;
  const progress = useMemo(() => ((idx + (answered ? 1 : 0)) / total) * 100, [idx, answered, total]);

  const isCorrect = selected !== null && problem.choices.find((c) => c.key === selected)?.correct;

  const submit = () => {
    if (selected === null) return;
    setAnswered(true);
    if (isCorrect) setScore((s) => s + 1);
  };

  const next = () => {
    if (idx + 1 >= total) {
      setDone(true);
      return;
    }
    setIdx(idx + 1);
    setSelected(null);
    setAnswered(false);
    setShowHint(false);
  };

  const reset = () => {
    setIdx(0);
    setSelected(null);
    setAnswered(false);
    setShowHint(false);
    setScore(0);
    setDone(false);
  };

  if (done) {
    const pct = Math.round((score / total) * 100);
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="border-gold/40 bg-gradient-to-br from-surface to-gold/10 shadow-glow">
            <CardHeader className="text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold/20 text-gold ring-1 ring-gold/40">
                <span className="text-3xl">🏆</span>
              </div>
              <CardTitle className="mt-3 font-display text-3xl">Practice complete</CardTitle>
              <CardDescription>
                You scored <span className="font-semibold text-foreground">{score} / {total}</span> ({pct}%) and earned <span className="font-semibold text-gold">+{score * 20} XP</span>.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center gap-2">
              <Button onClick={reset}><RotateCcw className="mr-2 h-4 w-4" /> Practice again</Button>
              <Button asChild variant="outline">
                <a href="/student">Back to overview</a>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Practice set</p>
          <h1 className="mt-1 font-display text-2xl font-bold">
            Problem {idx + 1} <span className="text-muted-foreground">/ {total}</span>
          </h1>
        </div>
        <Badge variant="secondary">{problem.topic}</Badge>
      </div>

      <Progress value={progress} className="mb-6 h-2" />

      <AnimatePresence mode="wait">
        <motion.div
          key={problem.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-xl">{problem.prompt}</CardTitle>
            </CardHeader>
            <CardContent>
              <MathBlock tex={problem.tex} />

              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {problem.choices.map((c) => {
                  const isSel = selected === c.key;
                  const showState = answered && (isSel || c.correct);
                  return (
                    <button
                      key={c.key}
                      onClick={() => !answered && setSelected(c.key)}
                      disabled={answered}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border px-4 py-3 text-left font-mono text-sm transition-all",
                        !answered && "hover:border-primary/50 hover:bg-primary/5",
                        !answered && isSel && "border-primary bg-primary/10 ring-2 ring-primary/40",
                        !answered && !isSel && "border-border bg-surface/40",
                        showState && c.correct && "border-success bg-success/10 text-foreground",
                        showState && !c.correct && isSel && "border-destructive bg-destructive/10",
                        answered && !isSel && !c.correct && "opacity-50",
                      )}
                    >
                      <span className="grid h-6 w-6 place-items-center rounded-md bg-background/50 text-xs font-bold uppercase">
                        {c.key}
                      </span>
                      <span className="flex-1">{c.label}</span>
                      {showState && c.correct && <CheckCircle2 className="h-5 w-5 text-success" />}
                      {showState && !c.correct && isSel && <XCircle className="h-5 w-5 text-destructive" />}
                    </button>
                  );
                })}
              </div>

              {showHint && !answered && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-start gap-2 rounded-lg border border-gold/30 bg-gold/10 p-3 text-sm"
                >
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <p>{problem.hint}</p>
                </motion.div>
              )}

              {answered && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "mt-4 rounded-lg border p-3 text-sm",
                    isCorrect
                      ? "border-success/40 bg-success/10"
                      : "border-destructive/40 bg-destructive/10",
                  )}
                >
                  <p className="font-display font-semibold">
                    {isCorrect ? "Nice — that's it." : "Not quite."}
                  </p>
                  <p className="mt-1 text-muted-foreground">{problem.explanation}</p>
                </motion.div>
              )}

              <div className="mt-6 flex flex-wrap justify-between gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowHint(true)}
                  disabled={answered || showHint}
                >
                  <Lightbulb className="mr-1 h-4 w-4" /> Hint
                </Button>
                {!answered ? (
                  <Button onClick={submit} disabled={selected === null}>
                    Submit answer
                  </Button>
                ) : (
                  <Button onClick={next}>
                    {idx + 1 >= total ? "Finish" : "Next problem"}
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
