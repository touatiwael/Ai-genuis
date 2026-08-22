# Implementation Plan: Auth Routing Restructure

**Branch**: `auth-routing-restructure` | **Date**: 2026-08-20 | **Spec**: [spec.md](file:///c:/Users/Pash/Documents/GitHub/formula-flight-lab/.specify/specs/auth-routing-restructure/spec.md)

**Input**: Feature specification from `.specify/specs/auth-routing-restructure/spec.md`

## Summary

Eliminate the unnecessary Clerk Backend API round-trip from the chat endpoint so that all data operations resolve the Supabase user ID from the local `profiles` table. The codebase already implements this fast path for 95% of server functions via `requireClerkAuth` → `resolveSupabaseUserId()`. The sole violator is `chat.ts`, which calls `clerkClient().users.getUser()` on every message.

## Technical Context

**Language/Version**: TypeScript 5.x (TanStack Start / Vite / React)

**Primary Dependencies**: `@clerk/tanstack-react-start` (auth), `@supabase/supabase-js` (data), `@tanstack/react-start` (framework)

**Storage**: Supabase PostgreSQL (accessed via `service_role` key from server functions)

**Testing**: Manual verification + grep-based audit (no test framework for server functions currently)

**Target Platform**: Web (SSR via TanStack Start / Vinxi)

**Project Type**: Web application (full-stack SSR)

**Constraints**: Zero frontend UI changes. Zero Clerk UI component adoption. Preserve provision-on-read pattern.

## Architecture Analysis

### Current Auth Flow (two entry points)

```
┌─────────────────────────────────────────────────────────────┐
│ FAST PATH (requireClerkAuth middleware)                      │
│ auth() → JWT validation (local, no HTTP)                     │
│ → resolveSupabaseUserId() → SELECT from profiles (local DB)  │
│ → getEffectiveRole() → SELECT from user_roles (local DB)     │
│ → 0 Clerk API calls ✅                                       │
│                                                              │
│ Used by: ALL server functions (student-profile, tutor-history,│
│          exercise-crud, feedback, meetings-store, content,    │
│          teacher-data, admin-store, practice)                 │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ SLOW PATH (chat.ts API route) ❌                             │
│ auth() → JWT validation (local)                              │
│ → clerkClient().users.getUser() → HTTP to Clerk API (~150ms) │
│ → user.externalId → Supabase UUID                            │
│ → 1 Clerk API call per message ❌                            │
└─────────────────────────────────────────────────────────────┘
```

### Clerk Usage Inventory

| File                                            | Import                             | Purpose                       | Category     | Action                              |
| ----------------------------------------------- | ---------------------------------- | ----------------------------- | ------------ | ----------------------------------- |
| `src/routes/api/chat.ts`                        | `clerkClient`                      | `users.getUser()` per message | Data (WRONG) | **FIX → use resolveSupabaseUserId** |
| `src/server.ts`                                 | `clerkMiddleware`                  | Unused import                 | Dead code    | **REMOVE**                          |
| `src/start.ts`                                  | `clerkMiddleware`                  | Verify if used                | Infra        | **VERIFY**                          |
| `src/integrations/clerk/provisioning.server.ts` | `clerkClient`                      | One-time user provisioning    | Account      | Keep                                |
| `src/routes/api/clerk-webhook.ts`               | `@clerk/backend`                   | Webhook verification          | Account      | Keep                                |
| `src/integrations/clerk/auth-middleware.ts`     | `auth`                             | JWT validation (no HTTP)      | Infra        | Keep                                |
| `src/lib/auth-guard.ts`                         | `auth`                             | JWT validation (no HTTP)      | Infra        | Keep                                |
| `src/routes/__root.tsx`                         | `ClerkProvider`                    | Session management            | Account      | Keep                                |
| `src/routes/signin.tsx`                         | `useSignIn`, `useClerk`            | Login flow                    | Account      | Keep                                |
| `src/routes/signup.tsx`                         | `useSignUp`, `useClerk`            | Registration                  | Account      | Keep                                |
| `src/routes/forgot-password.tsx`                | `useSignIn`                        | Password reset                | Account      | Keep                                |
| `src/routes/reset-password.tsx`                 | `useSignIn`                        | Password reset                | Account      | Keep                                |
| `src/routes/sso-callback.tsx`                   | `AuthenticateWithRedirectCallback` | OAuth callback                | Account      | Keep                                |
| `src/routes/verify-email-callback.tsx`          | `useSignUp`, `useClerk`            | Email verification            | Account      | Keep                                |
| `src/components/social-auth.tsx`                | `useSignIn`                        | Social login buttons          | Account      | Keep                                |
| `src/components/mfa-settings.tsx`               | `useUser`                          | MFA TOTP setup                | Account      | Keep                                |
| `src/lib/auth.tsx`                              | `useUser`, `useClerkAuth`          | Frontend identity             | Account      | Keep                                |

### Data Operations (all already on fast path)

| Module               | Tables                                 | Clerk API? |
| -------------------- | -------------------------------------- | ---------- |
| `student-profile.ts` | `profiles`, `progress_events`          | No ✅      |
| `tutor-history.ts`   | `tutor_threads`, `tutor_messages`      | No ✅      |
| `exercise-crud.ts`   | `exercises`, `exercise_attempts`       | No ✅      |
| `feedback.ts`        | `message_feedback`                     | No ✅      |
| `meetings-store.ts`  | `meetings`                             | No ✅      |
| `content.ts`         | `lessons`, `lesson_materials`, storage | No ✅      |
| `teacher-data.ts`    | `classes`, `class_members`, `profiles` | No ✅      |
| `admin-store.ts`     | `reports`, `profiles`, `user_roles`    | No ✅      |

## Project Structure

### Documentation (this feature)

```text
.specify/specs/auth-routing-restructure/
├── spec.md              # Feature specification
├── plan.md              # This file
└── tasks.md             # Task breakdown
```

### Source Code (modified files)

```text
src/
├── routes/api/chat.ts                          # FIX: replace clerkClient with resolveSupabaseUserId
├── server.ts                                    # CLEANUP: remove unused clerkMiddleware import
├── start.ts                                     # VERIFY: check clerkMiddleware usage
└── integrations/clerk/provisioning.server.ts    # KEEP: provides resolveSupabaseUserId()
```

## Synchronization Assessment

**No new synchronization needed.** Existing mechanisms:

| Direction         | Mechanism                                    | What syncs                   |
| ----------------- | -------------------------------------------- | ---------------------------- |
| Clerk → Supabase  | Webhook (`clerk-webhook.ts`)                 | user.created/updated/deleted |
| Clerk → Supabase  | Provision-on-read (`provisioning.server.ts`) | First-access fallback        |
| Frontend → Clerk  | Clerk JS SDK (headless)                      | Password, email, MFA         |
| Server → Supabase | `requireClerkAuth` → `service_role`          | All domain data              |

## Complexity Tracking

> No constitution violations. This is a ~10-line change.
