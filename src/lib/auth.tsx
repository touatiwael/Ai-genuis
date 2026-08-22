import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";

import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";

export type Role = "student" | "teacher" | "admin";

export interface AuthUser {
  id: string; // This is the Supabase UUID (from externalId)
  email: string;
  displayName: string;
  role: Role;
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

// Fallback to fetch role if not in metadata yet
export const fetchRoleFallbackFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => data as { externalId: string })
  .handler(async ({ data: { externalId } }) => {
    // Dynamically import to avoid client-side bundling issues
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", externalId)
      .limit(1)
      .single();
    return data?.role || "student";
  });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const hydrate = useCallback(async () => {
    if (typeof window === "undefined") return; // Only hydrate on client

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      setUser(null);
      setLoading(false);
      return;
    }

    const { user: authUser } = session;
    const externalId = authUser.id;

    const role = (await fetchRoleFallbackFn({ data: { externalId } })) as Role;

    const email = authUser.email || "";
    const displayName = authUser.user_metadata?.first_name || email.split("@")[0] || "User";

    setUser({
      id: externalId,
      email,
      displayName,
      role,
    });
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    hydrate();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event: string) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "TOKEN_REFRESHED") {
        hydrate();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [hydrate, supabase]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const refreshUser = async () => {
    await hydrate();
  };

  return (
    <AuthContext.Provider value={{ user, loading, signOut, refreshUser }}>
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
  if (role === "admin" || role === "teacher") return "/teacher";
  return "/student";
}
