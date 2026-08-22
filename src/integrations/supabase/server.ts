import { createServerClient } from "@supabase/ssr";
import { getCookie, setCookie, getRequestHeader } from "@tanstack/react-start/server";
import type { Database } from "./types";

export function createSupabaseServerClient() {
  const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const SUPABASE_PUBLISHABLE_KEY =
    process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new Error("Missing Supabase environment variables");
  }

  return createServerClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        // In TanStack Start, we can manually parse the cookie header or rely on getCookie.
        // Since getCookie requires a specific name, and getAll expects an array of cookies,
        // it's easier to parse the raw Cookie header if needed, or if getAll isn't strictly required
        // for auth in newer @supabase/ssr versions, we can just implement get/set/remove.
        // However, @supabase/ssr v0.3+ requires getAll() and setAll().
        // A simple implementation using getCookie:
        return Object.entries(parseCookieHeader()).map(([name, value]) => ({ name, value }));
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          setCookie(name, value, {
            ...options,
            httpOnly: options.httpOnly ?? true,
            secure: process.env.NODE_ENV === "production",
          });
        });
      },
    },
  });
}

function parseCookieHeader() {
  const cookieHeader = getRequestHeader("cookie") || "";
  return cookieHeader.split(";").reduce(
    (acc, currentCookie) => {
      const [name, ...rest] = currentCookie.split("=");
      if (name && rest.length > 0) {
        acc[name.trim()] = rest.join("=").trim();
      }
      return acc;
    },
    {} as Record<string, string>,
  );
}
