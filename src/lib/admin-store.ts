import { useSyncExternalStore } from "react";
import { ORG_USERS, type OrgUser } from "./admin-data";

// ---------- Types ----------
export interface AdminReport {
  id: string;
  fromName: string;
  fromEmail: string;
  fromRole: "student" | "teacher";
  subject: string;
  message: string;
  ts: number;
  read: boolean;
}

interface AdminState {
  reports: AdminReport[];
  deletedIds: string[];
  blockedEmails: string[];
  extraUsers: OrgUser[];
}

const KEY = "mathgenius.admin.store.v1";

const defaultState: AdminState = {
  reports: [
    {
      id: "r-seed-1",
      fromName: "Layla Ben Ali",
      fromEmail: "layla@school.edu",
      fromRole: "student",
      subject: "Lesson video won't load",
      message: "The trigonometry intro video shows a black screen on my tablet.",
      ts: Date.now() - 1000 * 60 * 45,
      read: false,
    },
    {
      id: "r-seed-2",
      fromName: "Ms. Rivera",
      fromEmail: "rivera@school.edu",
      fromRole: "teacher",
      subject: "Assignment scores not syncing",
      message: "Two students completed the quiz but scores stayed at 0.",
      ts: Date.now() - 1000 * 60 * 60 * 3,
      read: false,
    },
  ],
  deletedIds: [],
  blockedEmails: [],
  extraUsers: [],
};

// ---------- Store ----------
let state: AdminState = load();
const listeners = new Set<() => void>();

function load(): AdminState {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<AdminState>;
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

// ---------- Reports ----------
export function addReport(input: Omit<AdminReport, "id" | "ts" | "read">) {
  const report: AdminReport = {
    ...input,
    id: `r-${crypto.randomUUID()}`,
    ts: Date.now(),
    read: false,
  };
  state = { ...state, reports: [report, ...state.reports] };
  persist();
}

export function markAllReportsRead() {
  state = { ...state, reports: state.reports.map((r) => ({ ...r, read: true })) };
  persist();
}

export function useReports(): AdminReport[] {
  return useSyncExternalStore(
    subscribe,
    () => state.reports,
    () => defaultState.reports,
  );
}

// ---------- Users ----------
export function useMergedUsers(): OrgUser[] {
  return useSyncExternalStore(
    subscribe,
    () => {
      const base = [...ORG_USERS, ...state.extraUsers];
      return base
        .filter((u) => !state.deletedIds.includes(u.id))
        .map((u) =>
          state.blockedEmails.includes(u.email.toLowerCase())
            ? { ...u, status: "suspended" as const }
            : u,
        );
    },
    () => ORG_USERS,
  );
}

export function useBlockedEmails(): string[] {
  return useSyncExternalStore(
    subscribe,
    () => state.blockedEmails,
    () => [],
  );
}

export function isEmailBlocked(email: string): boolean {
  return state.blockedEmails.includes(email.toLowerCase());
}

export function deleteUser(id: string) {
  state = { ...state, deletedIds: [...new Set([...state.deletedIds, id])] };
  persist();
}

export function blockEmail(email: string) {
  const e = email.toLowerCase();
  state = { ...state, blockedEmails: [...new Set([...state.blockedEmails, e])] };
  persist();
}

export function unblockEmail(email: string) {
  const e = email.toLowerCase();
  state = { ...state, blockedEmails: state.blockedEmails.filter((x) => x !== e) };
  persist();
}

export function addInvitedUser(input: {
  email: string;
  name?: string;
  role: "student" | "teacher" | "admin";
}) {
  const name = input.name || input.email.split("@")[0] || "New user";
  const user: OrgUser = {
    id: `x-${crypto.randomUUID()}`,
    name,
    email: input.email,
    role: input.role,
    status: "invited",
    lastActive: "—",
    joined: new Date().toISOString().slice(0, 10),
  };
  state = { ...state, extraUsers: [...state.extraUsers, user] };
  persist();
  return user;
}
