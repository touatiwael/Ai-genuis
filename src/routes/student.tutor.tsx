import { useChat } from "@ai-sdk/react";
import { createFileRoute } from "@tanstack/react-router";
import { type UIMessage } from "ai";
import { motion } from "framer-motion";
import {
  Copy,
  Download,
  FileDown,
  MessageSquarePlus,
  Paperclip,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Wand2,
  X,
  GraduationCap,
  FileText,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { MathText } from "@/components/math-text";
import { VoiceInput } from "@/components/voice-input";
import { VoiceOutput } from "@/components/voice-output";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import {
  useThreads,
  useCreateThread,
  useUpsertThread,
  useDeleteThread,
  type TutorThread,
} from "@/lib/tutor-history";
import { cn } from "@/lib/utils";
import { createAuthenticatedTransport } from "@/lib/chat-transport";
import { uploadAttachmentFn } from "@/lib/attachments";

const SUGGESTIONS = [
  "Help me solve 2x + 7 = 19",
  "Explain the quadratic formula",
  "Why does the Pythagorean theorem work?",
  "What is a limit, in plain English?",
];

export const Route = createFileRoute("/student/tutor")({
  head: () => ({ meta: [{ title: "AI Tutor — MathGenius" }] }),
  component: TutorPage,
});

function TutorPage() {
  const { t, lang } = useI18n();
  const {
    data: threads = [],
    isPending,
    isError: threadsError,
    error: threadsQueryError,
  } = useThreads();
  const createThread = useCreateThread();
  const [activeId, setActiveId] = useState<string>("");
  const bootstrappedRef = useRef(false);

  // Bootstrap once: either open the most recent thread or create a new one.
  useEffect(() => {
    if (bootstrappedRef.current || isPending) return;
    if (threads.length > 0) {
      bootstrappedRef.current = true;
      setActiveId(threads[0].id);
    } else if (!createThread.isPending) {
      bootstrappedRef.current = true;
      createThread.mutate(undefined, {
        onSuccess: (thread) => setActiveId(thread.id),
      });
    }
  }, [threads, isPending, createThread]);

  if (createThread.isError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <Card className="max-w-lg space-y-3 border-destructive/30 bg-destructive/5 p-8">
        <h2 className="text-xl font-bold">Failed to create thread</h2>
          <p className="text-sm text-muted-foreground">
            {createThread.error?.message || "Please check your Supabase server configuration."}
          </p>
        </Card>
      </div>
    );
  }

  if (threadsError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <Card className="max-w-lg space-y-3 border-destructive/30 bg-destructive/5 p-8">
          <h2 className="text-xl font-bold">Unable to load tutor threads</h2>
          <p className="text-sm text-muted-foreground">
            {threadsQueryError?.message || "Please check your Supabase server configuration."}
          </p>
        </Card>
      </div>
    );
  }

  if (isPending || !activeId) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <Card className="p-8 text-center">
          <p className="text-sm text-muted-foreground">Loading tutor...</p>
        </Card>
      </div>
    );
  }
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
  threads: TutorThread[];
  lang: string;
  t: (k: string, v?: Record<string, string | number>) => string;
}

function TutorLayout({ activeId, setActiveId, threads, lang, t }: LayoutProps) {
  const activeThread = useMemo(() => threads.find((th) => th.id === activeId), [threads, activeId]);
  const initialMessages = useMemo<UIMessage[]>(() => activeThread?.messages ?? [], [activeThread]);
  const [input, setInput] = useState("");
  const [voiceReplyId, setVoiceReplyId] = useState<string | null>(null);
  const voiceReplyPendingRef = useRef(false);
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const upsertThread = useUpsertThread();
  const deleteThreadMut = useDeleteThread();
  const createThreadMut = useCreateThread();

  const transport = useMemo(
    () => createAuthenticatedTransport({ api: "/api/chat", body: { lang } }),
    [lang],
  );

  const { messages, sendMessage, status, error } = useChat({
    id: activeId,
    messages: initialMessages,
    transport,
    onFinish: ({ messages: msgs }) => {
      const lastMessage = msgs[msgs.length - 1] as UIMessage | undefined;
      if (voiceReplyPendingRef.current && lastMessage?.role === "assistant") {
        setVoiceReplyId(lastMessage.id);
        voiceReplyPendingRef.current = false;
      }
      upsertThread.mutate(
        { threadId: activeId, messages: msgs as UIMessage[] },
        {
          onError: (err) => toast.error("Failed to save thread: " + err.message),
        },
      );
    },
    onError: (err) => {
      toast.error("AI Error: " + err.message);
    },
  }) as any;

  // Persist on user turn (before the assistant finishes)
  const prevLenRef = useRef(0);
  useEffect(() => {
    if (messages.length === 0 || messages.length === prevLenRef.current) return;
    prevLenRef.current = messages.length;
    upsertThread.mutate({ threadId: activeId, messages: messages as UIMessage[] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length, activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  const [isUploading, setIsUploading] = useState(false);

  const busy = status === "submitted" || status === "streaming" || isUploading;

  const send = async (text: string) => {
    const trimmed = text.trim();
    if ((!trimmed && attachments.length === 0) || busy) return;

    let attachmentUrls: string[] = [];
    if (attachments.length > 0) {
      setIsUploading(true);
      const toastId = toast.loading(t("tutor.uploading") || "Uploading attachments...");
      for (const file of attachments) {
        const ext = file.name.split(".").pop() || "bin";
        const formData = new FormData();
        formData.append("file", file);
        formData.append("ext", ext);

        try {
          const result = await uploadAttachmentFn({ data: formData });
          attachmentUrls.push(result.url);
        } catch (err) {
          toast.error("Failed to upload " + file.name);
        }
      }
      toast.dismiss(toastId);
      setIsUploading(false);
    }

    void sendMessage({
      text: trimmed || "(attached files)",
      files: attachmentUrls.map((url) => ({
        type: "file" as const,
        url,
        mediaType: "application/octet-stream",
      })),
    });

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
    createThreadMut.mutate(undefined, {
      onSuccess: (thread) => setActiveId(thread.id),
      onError: (err) => toast.error("Failed to create thread: " + err.message),
    });
  };

  const removeThread = (id: string) => {
    deleteThreadMut.mutate(id, {
      onSuccess: () => {
        if (id === activeId) {
          const remaining = threads.filter((x) => x.id !== id);
          if (remaining.length > 0) {
            setActiveId(remaining[0].id);
          } else {
            createThreadMut.mutate(undefined, {
              onSuccess: (thread) => setActiveId(thread.id),
            });
          }
        }
      },
    });
  };

  const exportPdf = async () => {
    if (messages.length === 0) {
      toast.error(t("tutor.export_empty"));
      return;
    }
    const { exportBlocksToPdf } = await import("@/lib/pdf-export");
    const blocks = messages
      .map((m: any) => {
        const text = m.parts
          .map((p: any) => (p.type === "text" ? p.text : ""))
          .join("")
          .replace(/^\s*\[EXERCISE\]\s*/i, "")
          .trim();
        if (!text) return null;
        return {
          role: m.role as "user" | "assistant",
          label: m.role === "user" ? t("tutor.export_user") : t("tutor.export_ai"),
          text,
        };
      })
      .filter(
        (b: any): b is { role: "user" | "assistant"; label: string; text: string } => b !== null,
      );

    const slug = (activeThread?.title || "conversation")
      .replace(/[^a-z0-9-_]+/gi, "-")
      .slice(0, 40);
    const fileName = `mathgenius-tutor-${slug}.pdf`;
    try {
      await exportBlocksToPdf({
        title: t("tutor.title"),
        subtitle: new Date().toLocaleString(),
        blocks,
        fileName,
      });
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
            <p className="font-mono text-xs uppercase tracking-widest text-primary">
              {t("tutor.title")}
            </p>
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
          {messages.map((m: any) => {
            const rawText = m.parts.map((p: any) => (p.type === "text" ? p.text : "")).join("");
            const isExercise = m.role === "assistant" && /^\s*\[EXERCISE\]/i.test(rawText);
            const isExam = m.role === "assistant" && /^\s*\[EXAM\]/i.test(rawText);
            const isGeneratedItem = isExercise || isExam;

            let text = rawText;
            let examHeader = "";

            if (isExercise) {
              text = rawText.replace(/^\s*\[EXERCISE\]\s*/i, "");
            } else if (isExam) {
              const lines = rawText.replace(/^\s*\[EXAM\]\s*/i, "").split("\n");
              examHeader = lines[0]?.trim() || "";
              text = lines.slice(1).join("\n").trim();
            }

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
                <div
                  className={cn(
                    "flex max-w-[80%] flex-col gap-2",
                    m.role === "user" && "items-end",
                  )}
                >
                  <div
                    className={cn(
                      "whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed",
                      m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface/70 ring-1 ring-border/60",
                      isExam && "border border-gold/40 bg-gold/5 shadow-sm",
                    )}
                  >
                    {isExercise && (
                      <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-primary ring-1 ring-primary/30">
                        <Wand2 className="h-3 w-3" />
                        {t("tutor.exercise_badge", { defaultValue: "EXERCISE" })}
                      </div>
                    )}
                    {isExam && (
                      <div className="mb-3">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-gold-foreground ring-1 ring-gold/40">
                          <GraduationCap className="h-3 w-3" />
                          {t("tutor.exam_badge", { defaultValue: "EXAM" })}
                        </div>
                        {examHeader && (
                          <div className="mt-2 font-display text-base font-semibold">
                            {examHeader}
                          </div>
                        )}
                      </div>
                    )}

                    {isGeneratedItem ? (
                      <div>
                        <MathText text={text} />
                      </div>
                    ) : m.role === "assistant" ? (
                      <MathText text={text} />
                    ) : (
                      text
                    )}
                  </div>
                  {m.role === "assistant" && (
                    <VoiceOutput
                      text={text}
                      lang={lang}
                      autoPlay={voiceReplyId === m.id}
                      className="self-start"
                    />
                  )}
                  {isGeneratedItem && (
                    <GeneratedItemActions
                      itemType={isExam ? "exam" : "exercise"}
                      text={text}
                      t={t}
                      onSimilar={() =>
                        send(
                          t(`tutor.similar_${isExam ? "exam" : "exercise"}`, {
                            defaultValue: `Generate a similar ${isExam ? "exam" : "exercise"}:\n\n${text}`,
                          }),
                        )
                      }
                      onCorrection={() =>
                        send(
                          t(`tutor.correction_${isExam ? "exam" : "exercise"}`, {
                            defaultValue: `Provide the correction for this ${isExam ? "exam" : "exercise"}:\n\n${text}`,
                          }),
                        )
                      }
                      busy={busy}
                    />
                  )}
                </div>
              </motion.div>
            );
          })}

          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center opacity-80">
              <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
                <Sparkles className="h-8 w-8" />
              </div>
              <h2 className="mb-2 font-display text-xl font-semibold">
                {t("tutor.welcome_title", { defaultValue: "Socratic guidance, on demand" })}
              </h2>
              <p className="max-w-sm text-sm text-muted-foreground">
                {t("tutor.welcome_desc", {
                  defaultValue:
                    "I won't just give you the answer — I'll guide you to it. What are we working on?",
                })}
              </p>
            </div>
          )}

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

        {messages.length === 0 && (
          <div className="border-t border-border/60 p-4">
            <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
              {t("tutor.try_asking", { defaultValue: "Try asking" })}
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  disabled={busy}
                  className="rounded-full border border-border bg-surface/60 px-3 py-1.5 text-xs transition-colors hover:border-primary/50 hover:bg-primary/10 disabled:opacity-50"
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
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder={t("tutor.placeholder")}
              rows={1}
              className="min-h-[44px] flex-1 resize-none text-sm"
            />
            <VoiceInput
              lang={lang}
              disabled={busy}
              onTranscript={(transcript) => {
                setInput(transcript);
                voiceReplyPendingRef.current = true;
                void send(transcript);
              }}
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

interface GeneratedItemActionsProps {
  itemType: "exercise" | "exam";
  text: string;
  t: (k: string, v?: Record<string, string | number>) => string;
  onSimilar: () => void;
  onCorrection: () => void;
  busy: boolean;
}

function GeneratedItemActions({
  itemType,
  text,
  t,
  onSimilar,
  onCorrection,
  busy,
}: GeneratedItemActionsProps) {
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
      const { exportBlocksToPdf } = await import("@/lib/pdf-export");
      const fileName = `mathgenius-${itemType}-${Date.now()}.pdf`;
      await exportBlocksToPdf({
        title: t(`tutor.${itemType}_pdf_title`, { defaultValue: itemType.toUpperCase() }),
        subtitle: new Date().toLocaleString(),
        blocks: [{ text }],
        fileName,
      });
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
      <Button
        size="sm"
        variant="outline"
        onClick={onSimilar}
        disabled={busy}
        className="h-7 gap-1 px-2 text-xs"
      >
        <RefreshCw className="h-3 w-3" />
        {t("tutor.similar")}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={onCorrection}
        disabled={busy}
        className="h-7 gap-1 px-2 text-xs"
      >
        <Wand2 className="h-3 w-3" />
        {t("tutor.correction")}
      </Button>
      <Button size="sm" variant="outline" onClick={downloadPdf} className="h-7 gap-1 px-2 text-xs">
        <FileDown className="h-3 w-3" />
        {t(`tutor.download_${itemType}`, { defaultValue: "Download PDF" })}
      </Button>
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
