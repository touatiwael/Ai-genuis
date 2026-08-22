# Architecture Plan: Migrate to Supabase Auth

## 1. Overview

This plan transitions the app's authentication from Clerk to Supabase. Supabase will act as the single source of truth for both authentication (`auth.users`) and application data (`public.*`). We will use `@supabase/ssr` to securely read and write authentication cookies on the server, which integrates seamlessly with TanStack Start.

## 2. Dependencies

- **Remove**: `@clerk/tanstack-react-start`, `@clerk/backend`, `@clerk/types`
- **Add**: `@supabase/ssr`

## 3. Database Architecture (Trigger-based Sync)

Instead of relying on webhooks to provision user profiles, we will use a native PostgreSQL trigger.

**Database Changes**:

1. Drop `clerk_user_id` from `public.profiles`.
2. Ensure `public.profiles.id` exactly matches `auth.users.id`.
3. Create a Postgres Function `handle_new_user()` that inserts into `public.profiles`.
4. Create a Postgres Trigger `on_auth_user_created` that fires `AFTER INSERT ON auth.users`.

## 4. Supabase Clients

- `src/integrations/supabase/client.server.ts`: Update to support cookie-based SSR. (Using `createServerClient` from `@supabase/ssr`).
- `src/integrations/supabase/client.ts`: Update to support browser-based auth. (Using `createBrowserClient` from `@supabase/ssr`).

## 5. Application Middleware

- **Remove**: `src/integrations/clerk/provisioning.server.ts` and `src/integrations/clerk/auth-middleware.ts`.
- **Add**: `src/integrations/supabase/auth-middleware.ts`.
  - `requireSupabaseAuth()`: Validates the JWT cookie on the server.
  - `requireRole()`: Fetches the user's role from `user_roles`.

## 6. Auth Context (`src/lib/auth.tsx`)

- Rewrite `AuthProvider` to listen to Supabase auth events (`onAuthStateChange`).
- Keep the `AuthUser` interface identical so downstream components (like `checkAuthStatusFn` and `AuthShell`) do not break.

## 7. UI Components (Routes)

- `src/routes/signup.tsx`: Call `supabase.auth.signUp()`.
- `src/routes/signin.tsx`: Call `supabase.auth.signInWithPassword()`.
- `src/routes/forgot-password.tsx`: Call `supabase.auth.resetPasswordForEmail()`.
- `src/routes/reset-password.tsx`: Call `supabase.auth.updateUser({ password })`.
- `src/routes/__root.tsx`: Remove `<ClerkProvider>`.
