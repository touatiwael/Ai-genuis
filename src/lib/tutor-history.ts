// LocalStorage-backed tutor chat threads.
import { useEffect, useState } from "react";
import type { UIMessage } from "ai";

const KEY = "mg.tutor.threads";

export interface TutorThread {
  id: string;
  title: string;
  updatedAt: number;
  messages: UIMessage[];
}

function read(): TutorThread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as TutorThread[];
  } catch {
    return [];
  }
}

function write(threads: TutorThread[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(threads));
  window.dispatchEvent(new CustomEvent("mg-tutor-change"));
}

export function useThreads() {
  const [threads, setThreads] = useState<TutorThread[]>([]);
  useEffect(() => {
    setThreads(read());
    const onChange = () => setThreads(read());
    window.addEventListener("mg-tutor-change", onChange);
    return () => window.removeEventListener("mg-tutor-change", onChange);
  }, []);
  return threads;
}

export function createThread(id?: string): TutorThread {
  const thread: TutorThread = {
    id: id ?? (typeof crypto !== "undefined" ? crypto.randomUUID() : String(Date.now())),
    title: "",
    updatedAt: Date.now(),
    messages: [],
  };
  const all = read();
  all.unshift(thread);
  write(all);
  return thread;
}

export function upsertThread(id: string, messages: UIMessage[]) {
  const all = read();
  let idx = all.findIndex((t) => t.id === id);
  if (idx < 0) {
    all.unshift({ id, title: "", updatedAt: Date.now(), messages });
    idx = 0;
  }
  const first = messages.find((m) => m.role === "user");
  const rawTitle = first
    ? first.parts
        .map((p: { type: string; text?: string }) => (p.type === "text" ? p.text ?? "" : ""))
        .join(" ")
        .trim()
        .slice(0, 60)
    : "";
  all[idx] = {
    ...all[idx],
    messages,
    updatedAt: Date.now(),
    title: rawTitle || all[idx].title || "…",
  };
  // Re-sort by updatedAt desc
  all.sort((a, b) => b.updatedAt - a.updatedAt);
  write(all);
}

export function deleteThread(id: string) {
  write(read().filter((t) => t.id !== id));
}

export function getThread(id: string): TutorThread | undefined {
  return read().find((t) => t.id === id);
}
