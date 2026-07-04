import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Send, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { MathInline } from "@/components/math";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/student/tutor")({
  head: () => ({
    meta: [{ title: "AI Tutor — MathGenius AI" }],
  }),
  component: TutorPage,
});

interface Msg {
  id: string;
  role: "user" | "tutor";
  text: string;
  tex?: string;
}

const SUGGESTIONS = [
  "Help me solve 2x + 7 = 19",
  "Explain the quadratic formula",
  "Why does the Pythagorean theorem work?",
  "What is a limit, in plain English?",
];

const SEED: Msg[] = [
  {
    id: "1",
    role: "tutor",
    text: "Hey! I'm your Socratic tutor. I won't just give you the answer — I'll guide you to it. What are we working on?",
  },
];

export function TutorPage() {
  const [messages, setMessages] = useState<Msg[]>(SEED);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", text: trimmed };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setThinking(true);

    // Mock Socratic reply
    setTimeout(() => {
      const reply = generateSocraticReply(trimmed);
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: "tutor", ...reply }]);
      setThinking(false);
    }, 700);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-4xl flex-col px-4 py-6">
      <div className="mb-4">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">AI Tutor</p>
        <h1 className="mt-1 font-display text-2xl font-bold">Socratic guidance, on demand</h1>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn("flex gap-3", m.role === "user" && "justify-end")}
            >
              {m.role === "tutor" && (
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/30">
                  <Sparkles className="h-4 w-4" />
                </div>
              )}
              <div
                className={cn(
                  "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface/70 ring-1 ring-border/60",
                )}
              >
                <p className="whitespace-pre-wrap">{m.text}</p>
                {m.tex && (
                  <div className="mt-2">
                    <MathInline tex={m.tex} />
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          {thinking && (
            <div className="flex gap-3">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/30">
                <Sparkles className="h-4 w-4 animate-pulse" />
              </div>
              <div className="flex items-center gap-1 rounded-2xl bg-surface/70 px-4 py-3 ring-1 ring-border/60">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
              </div>
            </div>
          )}
        </div>

        {messages.length <= 1 && (
          <div className="border-t border-border/60 p-4">
            <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Try asking</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-border bg-surface/60 px-3 py-1.5 text-xs transition-colors hover:border-primary/50 hover:bg-primary/10"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-end gap-2 border-t border-border/60 p-3"
        >
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder="Ask a question, paste a problem, or type LaTeX…"
            rows={1}
            className="min-h-[44px] resize-none font-mono text-sm"
          />
          <Button type="submit" size="icon" disabled={!input.trim() || thinking}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>

      <p className="mt-3 text-center text-xs text-muted-foreground">
        This tutor is running in demo mode — connect Lovable Cloud + AI Gateway to make it live.
      </p>
    </div>
  );
}

function generateSocraticReply(input: string): { text: string; tex?: string } {
  const s = input.toLowerCase();
  if (/quadratic|x\^?2/.test(s)) {
    return {
      text:
        "Great — let's build it together. For any equation of the form ax² + bx + c = 0, what happens when we complete the square? Try it and I'll steer.",
      tex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}",
    };
  }
  if (/pythagor|hypoten|right triangle/.test(s)) {
    return {
      text:
        "Instead of the answer, a question: if you drew squares on each of the three sides, what would you notice about their areas?",
      tex: "a^2 + b^2 = c^2",
    };
  }
  if (/limit|approach/.test(s)) {
    return {
      text:
        "A limit is what a function 'aims for' as its input gets arbitrarily close to some value — even if it never quite arrives. Pick any f(x) you know; where do you think it's heading as x → 0?",
      tex: "\\lim_{x \\to a} f(x) = L",
    };
  }
  if (/\d/.test(s)) {
    return {
      text:
        "Nice problem. Before we compute anything, tell me — what operation would isolate the unknown on one side? Start there and share your first step.",
    };
  }
  return {
    text:
      "Tell me what you already tried, and where you got stuck. The more I know about your thinking, the better I can guide it.",
  };
}
