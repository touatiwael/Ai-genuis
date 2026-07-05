import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Role = "student" | "teacher" | "admin";

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: Role;
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (email: string, password: string, displayName: string, role: Role) => Promise<AuthUser>;
  signOut: () => void;
}

const AuthContext = createContext<AuthState | null>(null);
const STORAGE_KEY = "mathgenius.auth.user";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (raw) setUser(JSON.parse(raw) as AuthUser);
    } catch {
      // ignore
    }
    setLoading(false);
  }, []);

  const persist = (u: AuthUser | null) => {
    setUser(u);
    if (typeof window === "undefined") return;
    if (u) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    else window.localStorage.removeItem(STORAGE_KEY);
  };

  const signIn: AuthState["signIn"] = async (email) => {
    // Mock: infer role from email. Accepts "admin"/"teacher" shortcuts or admin@/teacher@ prefixes.
    const normalized = email.trim().toLowerCase();
    const role: Role =
      normalized === "admin" || normalized.startsWith("admin@")
        ? "admin"
        : normalized === "teacher" || normalized.startsWith("teacher@")
          ? "teacher"
          : "student";
    const u: AuthUser = {
      id: crypto.randomUUID(),
      email,
      displayName: email.split("@")[0] ?? "Learner",
      role,
    };
    persist(u);
    return u;
  };

  const signUp: AuthState["signUp"] = async (email, _password, displayName, role) => {
    const u: AuthUser = { id: crypto.randomUUID(), email, displayName, role };
    persist(u);
    return u;
  };

  const signOut = () => persist(null);

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function dashboardPathForRole(role: Role): string {
  if (role === "admin") return "/admin";
  if (role === "teacher") return "/teacher";
  return "/student";
}
