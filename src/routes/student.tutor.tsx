import { useChat } from "@ai-sdk/react";
import { createFileRoute } from "@tanstack/react-router";
import { DefaultChatTransport, type UIMessage } from "ai";
import { motion } from "framer-motion";
import { Copy, Download, FileDown, MessageSquarePlus, Paperclip, RefreshCw, Send, Sparkles, Trash2, Wand2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { MathText } from "@/components/math-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { createThread, deleteThread, getThread, upsertThread, useThreads } from "@/lib/tutor-history";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/student/tutor")({
  head: () => ({ meta: [{ title: "AI Tutor — MathGenius" }] }),
  component: TutorPage,
});

function TutorPage() {
  const { t, lang } = useI18n();
  const threads = useThreads();
  const [activeId, setActiveId] = useState<string>("");
  const bootstrappedRef = useRef(false);

  // Bootstrap once: either open the most recent thread or create a new one.
  useEffect(() => {
    if (bootstrappedRef.current) return;
    bootstrappedRef.current = true;
    const existing = threads[0];
    setActiveId(existing ? existing.id : createThread().id);
  }, [threads]);

  if (!activeId) return null;
  return (
    <TutorLayout
      key={activeId}
      activeId={activeId}
      setActiveId={setActiveId}
      threads={threads}
      lang={lang}
      t={t}
    />
  );
}

interface LayoutProps {
  activeId: string;
  setActiveId: (id: string) => void;
  threads: ReturnType<typeof useThreads>;
  lang: string;
  t: (k: string, v?: Record<string, string | number>) => string;
}

function TutorLayout({ activeId, setActiveId, threads, lang, t }: LayoutProps) {
  const initialMessages = useMemo<UIMessage[]>(() => getThread(activeId)?.messages ?? [], [activeId]);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/chat", body: { lang } }),
    [lang],
  );

  const { messages, sendMessage, status } = useChat({
    id: activeId,
    messages: initialMessages,
    transport,
    onFinish: ({ messages: msgs }) => upsertThread(activeId, msgs as UIMessage[]),
  });

  // Persist mid-stream too (covers user turns before the assistant finishes)
  useEffect(() => {
    if (messages.length === 0) return;
    upsertThread(activeId, messages as UIMessage[]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length, activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  const busy = status === "submitted" || status === "streaming";

  const send = (text: string) => {
    const trimmed = text.trim();
    if ((!trimmed && attachments.length === 0) || busy) return;
    const attachmentNote =
      attachments.length > 0
        ? `\n\n[${attachments.length} attached file${attachments.length === 1 ? "" : "s"}: ${attachments
            .map((f) => `${f.name} (${formatBytes(f.size)})`)
            .join(", ")}]`
        : "";
    void sendMessage({ text: (trimmed || "(file attached)") + attachmentNote });
    setInput("");
    setAttachments([]);
  };

  const addFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const MAX = 10 * 1024 * 1024;
    const accepted: File[] = [];
    for (const f of Array.from(files)) {
      if (f.size > MAX) {
        toast.error(t("tutor.file_too_large"));
        continue;
      }
      accepted.push(f);
    }
    if (accepted.length > 0) setAttachments((prev) => [...prev, ...accepted]);
  };

  const newThread = () => {
    const th = createThread();
    setActiveId(th.id);
  };

  const removeThread = (id: string) => {
    deleteThread(id);
    if (id === activeId) {
      const remaining = threads.filter((x) => x.id !== id);
      setActiveId(remaining[0]?.id ?? createThread().id);
    }
  };

  const exportPdf = async () => {
    if (messages.length === 0) {
      toast.error(t("tutor.export_empty"));
      return;
    }
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 40;
    const maxWidth = pageWidth - margin * 2;
    let y = margin;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(t("tutor.title"), margin, y);
    y += 20;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(new Date().toLocaleString(), margin, y);
    y += 20;
    doc.setTextColor(0);

    for (const m of messages) {
      const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("").replace(/^\s*\[EXERCISE\]\s*/i, "").trim();
      if (!text) continue;
      const label = m.role === "user" ? t("tutor.export_user") : t("tutor.export_ai");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(m.role === "user" ? 30 : 90);
      if (y > pageHeight - margin) { doc.addPage(); y = margin; }
      doc.text(`${label}:`, margin, y);
      y += 14;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(0);
      const lines = doc.splitTextToSize(text, maxWidth) as string[];
      for (const line of lines) {
        if (y > pageHeight - margin) { doc.addPage(); y = margin; }
        doc.text(line, margin, y);
        y += 14;
      }
      y += 8;
    }

    const thread = getThread(activeId);
    const slug = (thread?.title || "conversation").replace(/[^a-z0-9-_]+/gi, "-").slice(0, 40);
    const fileName = `mathgenius-tutor-${slug}.pdf`;
    try {
      doc.save(fileName);
      toast.success(t("tutor.export_done"), { description: fileName });
    } catch (err) {
      toast.error(t("tutor.export_error"));
      console.error(err);
    }
  };

  return (
    <div className="mx-auto grid h-[calc(100vh-3.5rem)] max-w-6xl grid-cols-1 gap-4 px-4 py-4 md:grid-cols-[16rem_1fr]">
      <aside className="hidden min-h-0 flex-col rounded-xl border border-border/60 bg-surface/40 md:flex">
        <div className="flex items-center justify-between border-b border-border/60 p-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {t("tutor.history")}
          </p>
          <Button size="sm" variant="ghost" onClick={newThread} className="gap-1 px-2">
            <MessageSquarePlus className="h-4 w-4" />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {threads.length === 0 ? (
            <p className="p-3 text-xs text-muted-foreground">{t("tutor.empty_history")}</p>
          ) : (
            <ul className="space-y-1">
              {threads.map((th) => (
                <li key={th.id} className="group flex items-center gap-1">
                  <button
                    onClick={() => setActiveId(th.id)}
                    className={cn(
                      "min-w-0 flex-1 truncate rounded-md px-2 py-2 text-start text-sm transition-colors",
                      th.id === activeId
                        ? "bg-primary/15 text-foreground ring-1 ring-primary/30"
                        : "hover:bg-primary/5",
                    )}
                  >
                    {th.title || t("tutor.new")}
                  </button>
                  <button
                    onClick={() => removeThread(th.id)}
                    aria-label={t("tutor.delete")}
                    className="rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      <Card className="flex min-h-0 flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-border/60 p-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-primary">{t("tutor.title")}</p>
            <p className="text-sm text-muted-foreground">{t("tutor.subtitle")}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={exportPdf}
              className="gap-1.5"
              aria-label={t("tutor.export_pdf")}
              title={t("tutor.export_pdf")}
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">{t("tutor.export_pdf")}</span>
            </Button>
            <Button size="sm" variant="outline" onClick={newThread} className="gap-1 md:hidden">
              <MessageSquarePlus className="h-4 w-4" />
              {t("tutor.new")}
            </Button>
          </div>
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.map((m) => {
            const rawText = m.parts
              .map((p) => (p.type === "text" ? p.text : ""))
              .join("");
            const isExercise = m.role === "assistant" && /^\s*\[EXERCISE\]/i.test(rawText);
            const text = isExercise ? rawText.replace(/^\s*\[EXERCISE\]\s*/i, "") : rawText;
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn("flex gap-3", m.role === "user" && "justify-end")}
              >
                {m.role !== "user" && (
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/30">
                    <Sparkles className="h-4 w-4" />
                  </div>
                )}
                <div className={cn("flex max-w-[80%] flex-col gap-2", m.role === "user" && "items-end")}>
                  <div
                    className={cn(
                      "whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed",
                      m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface/70 ring-1 ring-border/60",
                    )}
                  >
                    {isExercise && (
                      <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-primary ring-1 ring-primary/30">
                        <Wand2 className="h-3 w-3" />
                        {t("tutor.exercise_badge")}
                      </div>
                    )}
                    {isExercise ? (
                      <div><MathText text={text} /></div>
                    ) : m.role === "assistant" ? (
                      <MathText text={text} />
                    ) : (
                      text
                    )}
                  </div>
                  {isExercise && (
                    <ExerciseActions
                      text={text}
                      t={t}
                      onSimilar={() => send(t("tutor.similar_prompt"))}
                      onCorrection={() => send(t("tutor.correction_prompt"))}
                      busy={busy}
                    />
                  )}
                </div>
              </motion.div>
            );
          })}
          {busy && (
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

        <form
          onSubmit={(e) => { e.preventDefault(); send(input); }}
          className="border-t border-border/60 p-3"
        >
          {attachments.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {attachments.map((f, idx) => (
                <div
                  key={`${f.name}-${idx}`}
                  className="flex items-center gap-2 rounded-lg border border-border/60 bg-surface/60 px-2 py-1 text-xs"
                >
                  <Paperclip className="h-3 w-3 text-primary" />
                  <span className="max-w-[180px] truncate">{f.name}</span>
                  <span className="text-muted-foreground">{formatBytes(f.size)}</span>
                  <button
                    type="button"
                    onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={t("tutor.remove_file")}
                    className="rounded p-0.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-end gap-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="*/*"
              className="hidden"
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <Button
              type="button"
              size="icon"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              aria-label={t("tutor.attach")}
              title={t("tutor.attach")}
              className="shrink-0 border-primary/40 text-primary hover:bg-primary/10"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
              }}
              placeholder={t("tutor.placeholder")}
              rows={1}
              className="min-h-[44px] flex-1 resize-none text-sm"
            />
            <Button
              type="submit"
              size="icon"
              disabled={(!input.trim() && attachments.length === 0) || busy}
              aria-label={t("tutor.send")}
              className="shrink-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}


interface ExerciseActionsProps {
  text: string;
  t: (k: string, v?: Record<string, string | number>) => string;
  onSimilar: () => void;
  onCorrection: () => void;
  busy: boolean;
}

function ExerciseActions({ text, t, onSimilar, onCorrection, busy }: ExerciseActionsProps) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t("tutor.copied"));
    } catch {
      toast.error(t("tutor.export_error"));
    }
  };

  const downloadPdf = async () => {
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 40;
      const maxWidth = pageWidth - margin * 2;
      let y = margin;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text(t("tutor.exercise_pdf_title"), margin, y);
      y += 20;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(120);
      doc.text(new Date().toLocaleString(), margin, y);
      y += 20;
      doc.setTextColor(0);
      doc.setFontSize(11);
      const lines = doc.splitTextToSize(text, maxWidth) as string[];
      for (const line of lines) {
        if (y > pageHeight - margin) { doc.addPage(); y = margin; }
        doc.text(line, margin, y);
        y += 14;
      }
      const fileName = `mathgenius-exercise-${Date.now()}.pdf`;
      doc.save(fileName);
      toast.success(t("tutor.export_done"), { description: fileName });
    } catch (err) {
      console.error(err);
      toast.error(t("tutor.export_error"));
    }
  };

  return (
    <div className="flex flex-wrap gap-1.5">
      <Button size="sm" variant="outline" onClick={copy} className="h-7 gap-1 px-2 text-xs">
        <Copy className="h-3 w-3" />
        {t("tutor.copy")}
      </Button>
      <Button size="sm" variant="outline" onClick={onSimilar} disabled={busy} className="h-7 gap-1 px-2 text-xs">
        <RefreshCw className="h-3 w-3" />
        {t("tutor.similar")}
      </Button>
      <Button size="sm" variant="outline" onClick={onCorrection} disabled={busy} className="h-7 gap-1 px-2 text-xs">
        <Wand2 className="h-3 w-3" />
        {t("tutor.correction")}
      </Button>
      <Button size="sm" variant="outline" onClick={downloadPdf} className="h-7 gap-1 px-2 text-xs">
        <FileDown className="h-3 w-3" />
        {t("tutor.download_exercise")}
      </Button>
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
