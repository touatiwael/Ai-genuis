import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Sparkles, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { generatePracticeQuestion, type PracticeQuestion } from "@/lib/practice.functions";
import { useI18n } from "@/lib/i18n";
import { addXp, readXp, xpAwardFor } from "@/lib/student-profile";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/student/practice")({
  head: () => ({ meta: [{ title: "Practice — MathGenius" }] }),
  component: PracticePage,
});

function PracticePage() {
  const { t, lang } = useI18n();
  const generate = useServerFn(generatePracticeQuestion);
  const [question, setQuestion] = useState<PracticeQuestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [xpDelta, setXpDelta] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setSelected(null);
    setXpDelta(null);
    try {
      const q = await generate({ data: { xp: readXp(), lang } });
      setQuestion(q);
    } catch {
      toast.error(t("practice.error"));
    } finally {
      setLoading(false);
    }
  };

  const answer = (idx: number) => {
    if (!question || selected !== null) return;
    setSelected(idx);
    const correct = idx === question.correctIndex;
    const delta = xpAwardFor(question.difficulty, correct);
    setXpDelta(delta);
    addXp(delta);
  };

  const isCorrect = question && selected === question.correctIndex;

  if (!question && !loading) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-6 py-10 text-center">
        <div className="mb-6 grid h-20 w-20 place-items-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/30">
          <Sparkles className="h-9 w-9" />
        </div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">{t("practice.title")}</h1>
        <p className="mt-3 max-w-md text-muted-foreground">{t("practice.subtitle")}</p>
        <Button size="lg" className="mt-8 gap-2 shadow-glow" onClick={load}>
          <Sparkles className="h-5 w-5" />
          {t("practice.start")}
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            {t("practice.title")}
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold">{t("practice.subtitle")}</h1>
        </div>
        {question && (
          <Badge variant="secondary" className="uppercase">
            {t("practice.difficulty")}: {question.difficulty}
          </Badge>
        )}
      </div>

      {loading && (
        <Card>
          <CardContent className="flex items-center justify-center gap-3 py-16 text-muted-foreground">
            <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
            <span className="ms-3 text-sm">{t("practice.loading")}</span>
          </CardContent>
        </Card>
      )}

      <AnimatePresence mode="wait">
        {question && !loading && (
          <motion.div
            key={question.question}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="font-display text-xl leading-relaxed">
                  {question.question}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 sm:grid-cols-2">
                  {question.choices.map((c, i) => {
                    const isSel = selected === i;
                    const showState = selected !== null && (isSel || i === question.correctIndex);
                    return (
                      <button
                        key={i}
                        onClick={() => answer(i)}
                        disabled={selected !== null}
                        className={cn(
                          "flex items-center gap-3 rounded-lg border px-4 py-3 text-start text-sm transition-all",
                          selected === null && "hover:border-primary/50 hover:bg-primary/5",
                          !showState && "border-border bg-surface/40",
                          showState &&
                            i === question.correctIndex &&
                            "border-success bg-success/10",
                          showState &&
                            isSel &&
                            i !== question.correctIndex &&
                            "border-destructive bg-destructive/10",
                          selected !== null &&
                            !isSel &&
                            i !== question.correctIndex &&
                            "opacity-50",
                        )}
                      >
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-background/50 text-xs font-bold">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className="flex-1">{c}</span>
                        {showState && i === question.correctIndex && (
                          <CheckCircle2 className="h-5 w-5 text-success" />
                        )}
                        {showState && isSel && i !== question.correctIndex && (
                          <XCircle className="h-5 w-5 text-destructive" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selected !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "mt-4 rounded-lg border p-3 text-sm",
                      isCorrect
                        ? "border-success/40 bg-success/10"
                        : "border-destructive/40 bg-destructive/10",
                    )}
                  >
                    <p className="font-display font-semibold">
                      {isCorrect ? t("practice.correct") : t("practice.wrong")}
                      {xpDelta !== null && (
                        <span className="ms-2 font-mono">
                          {xpDelta >= 0
                            ? t("practice.xp_gain", { n: xpDelta })
                            : t("practice.xp_loss", { n: -xpDelta })}
                        </span>
                      )}
                    </p>
                    <p className="mt-1 text-muted-foreground">{question.explanation}</p>
                  </motion.div>
                )}

                <div className="mt-6 flex justify-end">
                  <Button onClick={load} disabled={loading}>
                    {t("practice.next")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
