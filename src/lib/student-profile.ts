// Client-side (localStorage) profile + XP store.
// Mock-auth-friendly; can be migrated to Lovable Cloud later.
import { useEffect, useState } from "react";

export type Gender = "male" | "female";
export type InstitutionType = "school" | "college" | "university";

export interface StudentProfile {
  avatarDataUrl: string | null;
  institutionType: InstitutionType;
  institutionName: string;
  className: string;
  age: number | null;
  gender: Gender | null;
}

const PROFILE_KEY = "mg.profile";
const XP_KEY = "mg.xp";
const STREAK_KEY = "mg.streak";

const DEFAULT_PROFILE: StudentProfile = {
  avatarDataUrl: null,
  institutionType: "school",
  institutionName: "",
  className: "",
  age: null,
  gender: null,
};

export function readProfile(): StudentProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<StudentProfile>) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function writeProfile(p: StudentProfile) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
  window.dispatchEvent(new CustomEvent("mg-profile-change"));
}

export function readXp(): number {
  if (typeof window === "undefined") return 0;
  const n = Number(window.localStorage.getItem(XP_KEY) ?? "0");
  return Number.isFinite(n) ? n : 0;
}

export function addXp(delta: number): number {
  const next = Math.max(0, readXp() + delta);
  window.localStorage.setItem(XP_KEY, String(next));
  window.dispatchEvent(new CustomEvent("mg-xp-change"));
  return next;
}

export function readStreak(): number {
  if (typeof window === "undefined") return 0;
  const n = Number(window.localStorage.getItem(STREAK_KEY) ?? "7");
  return Number.isFinite(n) ? n : 0;
}

export function useProfile() {
  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  useEffect(() => {
    setProfile(readProfile());
    const onChange = () => setProfile(readProfile());
    window.addEventListener("mg-profile-change", onChange);
    return () => window.removeEventListener("mg-profile-change", onChange);
  }, []);
  return profile;
}

export function useXp() {
  const [xp, setXp] = useState(0);
  useEffect(() => {
    setXp(readXp());
    const onChange = () => setXp(readXp());
    window.addEventListener("mg-xp-change", onChange);
    return () => window.removeEventListener("mg-xp-change", onChange);
  }, []);
  return xp;
}

export function difficultyForXp(xp: number): "easy" | "medium" | "hard" | "expert" {
  if (xp < 200) return "easy";
  if (xp < 800) return "medium";
  if (xp < 2000) return "hard";
  return "expert";
}

export function xpAwardFor(difficulty: string, correct: boolean): number {
  const gains = { easy: 15, medium: 30, hard: 55, expert: 90 } as const;
  const losses = { easy: 5, medium: 10, hard: 18, expert: 25 } as const;
  const g = gains[difficulty as keyof typeof gains] ?? 15;
  const l = losses[difficulty as keyof typeof losses] ?? 5;
  return correct ? g : -l;
}
