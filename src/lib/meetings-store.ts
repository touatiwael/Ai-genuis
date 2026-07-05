import { useMemo, useSyncExternalStore } from "react";

export type MeetingField = "title" | "className" | "startsAt" | "durationMin" | "zoomUrl" | "notes";

export interface MeetingRevision {
  id: string;
  ts: number;
  editedByEmail?: string;
  changes: Array<{ field: MeetingField; from: string; to: string }>;
}

export interface ZoomMeeting {
  id: string;
  title: string;
  className: string;
  startsAt: string; // ISO datetime
  durationMin: number;
  zoomUrl: string;
  notes?: string;
  createdAt: number;
  createdByEmail?: string;
  revisions?: MeetingRevision[];
  historyPublic?: boolean;
}

export interface StudentNotification {
  id: string;
  kind: "meeting" | "meeting-edit" | "info";
  title: string;
  message: string;
  meetingId?: string;
  className?: string;
  ts: number;
  read: boolean;
}

interface MeetingsState {
  meetings: ZoomMeeting[];
  // notifications keyed by class name (mock — every student in that class sees it)
  notifsByClass: Record<string, StudentNotification[]>;
}

const KEY = "mathgenius.meetings.store.v1";

const defaultState: MeetingsState = { meetings: [], notifsByClass: {} };

let state: MeetingsState = load();
const listeners = new Set<() => void>();

function load(): MeetingsState {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<MeetingsState>;
    return { ...defaultState, ...parsed };
  } catch {
    return defaultState;
  }
}

function persist() {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function addMeeting(input: Omit<ZoomMeeting, "id" | "createdAt">): ZoomMeeting {
  const meeting: ZoomMeeting = {
    ...input,
    id: `m-${crypto.randomUUID()}`,
    createdAt: Date.now(),
  };
  const notif: StudentNotification = {
    id: `n-${crypto.randomUUID()}`,
    kind: "meeting",
    title: meeting.title,
    message: meeting.zoomUrl,
    meetingId: meeting.id,
    className: meeting.className,
    ts: Date.now(),
    read: false,
  };
  const existing = state.notifsByClass[meeting.className] ?? [];
  state = {
    meetings: [meeting, ...state.meetings],
    notifsByClass: { ...state.notifsByClass, [meeting.className]: [notif, ...existing] },
  };
  persist();
  return meeting;
}

export function deleteMeeting(id: string) {
  const target = state.meetings.find((m) => m.id === id);
  const nextByClass = { ...state.notifsByClass };
  if (target) {
    nextByClass[target.className] = (nextByClass[target.className] ?? []).filter(
      (n) => n.meetingId !== id,
    );
  }
  state = {
    meetings: state.meetings.filter((m) => m.id !== id),
    notifsByClass: nextByClass,
  };
  persist();
}

export function updateMeeting(
  id: string,
  updates: Partial<Omit<ZoomMeeting, "id" | "createdAt">>,
  editedByEmail?: string,
): ZoomMeeting | null {
  const current = state.meetings.find((m) => m.id === id);
  if (!current) return null;
  const merged: ZoomMeeting = { ...current, ...updates };

  // Compute diff for revision history
  const fields: MeetingField[] = ["title", "className", "startsAt", "durationMin", "zoomUrl", "notes"];
  const changes: MeetingRevision["changes"] = [];
  for (const f of fields) {
    const before = (current as unknown as Record<string, unknown>)[f];
    const after = (merged as unknown as Record<string, unknown>)[f];
    if ((before ?? "") !== (after ?? "")) {
      changes.push({ field: f, from: String(before ?? ""), to: String(after ?? "") });
    }
  }
  const updated: ZoomMeeting = changes.length
    ? {
        ...merged,
        revisions: [
          {
            id: `r-${crypto.randomUUID()}`,
            ts: Date.now(),
            editedByEmail,
            changes,
          },
          ...(current.revisions ?? []),
        ],
      }
    : merged;

  const nextByClass = { ...state.notifsByClass };
  // Remove old notification (class may have changed)
  nextByClass[current.className] = (nextByClass[current.className] ?? []).filter(
    (n) => n.meetingId !== id,
  );
  // Push a fresh notification for the updated meeting
  const notif: StudentNotification = {
    id: `n-${crypto.randomUUID()}`,
    kind: "meeting-edit",
    title: updated.title,
    message: updated.zoomUrl,
    meetingId: updated.id,
    className: updated.className,
    ts: Date.now(),
    read: false,
  };
  const existing = nextByClass[updated.className] ?? [];
  nextByClass[updated.className] = [notif, ...existing];

  state = {
    meetings: state.meetings.map((m) => (m.id === id ? updated : m)),
    notifsByClass: nextByClass,
  };
  persist();
  return updated;
}

export function setMeetingHistoryPublic(id: string, value: boolean): void {
  state = {
    ...state,
    meetings: state.meetings.map((m) => (m.id === id ? { ...m, historyPublic: value } : m)),
  };
  persist();
}

export function useMeetings(): ZoomMeeting[] {
  return useSyncExternalStore(
    subscribe,
    () => state.meetings,
    () => defaultState.meetings,
  );
}

import { useMemo } from "react";

export function useNotificationsForClasses(classNames: string[]): StudentNotification[] {
  const meetings = useSyncExternalStore(
    subscribe,
    () => state.notifsByClass,
    () => defaultState.notifsByClass,
  );
  const key = classNames.join("|");
  return useMemo(() => {
    const out: StudentNotification[] = [];
    for (const c of classNames) out.push(...(meetings[c] ?? []));
    return out.sort((a, b) => b.ts - a.ts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetings, key]);
}

export function useUpcomingMeetingsForClasses(classNames: string[]): ZoomMeeting[] {
  const meetings = useSyncExternalStore(
    subscribe,
    () => state.meetings,
    () => defaultState.meetings,
  );
  const key = classNames.join("|");
  return useMemo(() => {
    const now = Date.now();
    return meetings
      .filter((m) => classNames.includes(m.className))
      .filter((m) => new Date(m.startsAt).getTime() + m.durationMin * 60_000 > now)
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetings, key]);
}
