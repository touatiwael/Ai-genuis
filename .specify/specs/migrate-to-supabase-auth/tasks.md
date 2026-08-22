# Tasks: Migrate to Supabase Auth

**Input**: Design documents from `.specify/specs/migrate-to-supabase-auth/`
**Prerequisites**: Supabase Email Auth enabled in Supabase dashboard.

---

## Phase 1: Dependency Updates

**Goal**: Install necessary packages and remove Clerk.

- [x] T001 [US1] Run `npm install @supabase/ssr`
- [x] T002 [US1] Run `npm uninstall @clerk/tanstack-react-start @clerk/backend @clerk/types`
- [x] T003 [US1] Remove Clerk types and references from `tsconfig.json` or global type declarations if they exist.

## Phase 2: Supabase SSR Client Setup

**Goal**: Create Supabase clients that read and write cookies for TanStack Start SSR.

- [x] T004 [US2] Update `src/integrations/supabase/client.ts` to export a browser client using `createBrowserClient` from `@supabase/ssr`.
- [x] T005 [US2] Create `src/integrations/supabase/server.ts` to export a server client using `createServerClient` from `@supabase/ssr` (handles cookies via TanStack `getCookie`/`setCookie` headers).

## Phase 3: Database Trigger Migration

**Goal**: Automatically provision user profiles in PostgreSQL when Supabase Auth signs up a user.

- [x] T006 [US3] Create an SQL migration script to add the trigger `handle_new_user()` and attach it to `auth.users`.
- [x] T007 [US3] Create an SQL migration script to drop the `clerk_user_id` column from the `profiles` table.
- [x] T008 [US3] Execute the SQL migration in the Supabase Dashboard (or via CLI).

## Phase 4: Middleware & Server Guards

**Goal**: Move all protected route logic from Clerk to Supabase.

- [x] T009 [US2] Delete `src/integrations/clerk/provisioning.server.ts`
- [x] T010 [US2] Create `src/integrations/supabase/auth-middleware.ts` exporting `requireSupabaseAuth()` and `requireRole()`.
- [x] T011 [US2] Update `src/lib/auth-guard.ts` to use Supabase instead of Clerk.
- [x] T012 [US2] Remove `<ClerkProvider>` and `clerkMiddleware()` from `src/routes/__root.tsx`, `src/start.ts`, and `src/server.ts`.
- [x] T013 [US2] Audit `src/routes/api/chat.ts` and other backend routes, replacing `resolveSupabaseUserId` with `requireSupabaseAuth`.

## Phase 5: Auth Context & UI Rewrite

**Goal**: Rewrite the React hooks and forms to use Supabase Auth.

- [x] T014 [US2] Replace `src/routes/signin.tsx` with a Supabase email/password login UI.
- [x] T015 [US2] Replace `src/routes/signup.tsx` with a Supabase email/password signup UI.
- [x] T016 [US2] Replace `src/routes/forgot-password.tsx` with Supabase reset flow.
- [x] T017 [US2] Replace `src/routes/reset-password.tsx` with Supabase update password flow.
- [x] T018 [US2] Delete `src/routes/sso-callback.tsx` and `src/routes/verify-email-callback.tsx`.
- [x] T019 [US2] Update `src/lib/auth.tsx` (AuthProvider) to use Supabase state (`supabase.auth.onAuthStateChange`).
- [x] T020 [US2] Verify usages of `signOut()` via `useAuth()` hook in UI components are functioning (No changes needed).

## Phase 6: Verification

**Goal**: Verify the entire system works natively with Supabase.

- [x] T020 [US1] Run `npm run dev` and ensure no TypeScript errors or missing imports.
- [ ] T021 [US1] Sign up a new user via the UI. Verify the email reaches the inbox (or Supabase logs).
- [ ] T022 [US3] Verify `auth.users` and `public.profiles` are correctly synced for the new user.
- [ ] T023 [US2] Sign in and verify navigation to `/student` works via SSR without flashing.
