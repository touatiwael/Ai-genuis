# Tasks: Auth Routing Restructure

**Input**: Design documents from `.specify/specs/auth-routing-restructure/`

**Prerequisites**: plan.md (required), spec.md (required for user stories)

**Tests**: Manual verification + grep audit (no test framework for server functions).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Exact file paths included in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: No project initialization needed — this is a modification to an existing codebase.

- [x] T001 [US1] Audit all `clerkClient` usage across `src/` — identify every file importing it
- [x] T002 [US1] Audit all `@clerk` imports across `src/` — map account vs. data usage
- [x] T003 [US1] Verify `resolveSupabaseUserId()` in `src/integrations/clerk/provisioning.server.ts` handles the fast path (SELECT from profiles) and slow path (provision-on-read)
- [x] T004 [US4] Document architecture analysis in `.specify/specs/auth-routing-restructure/plan.md`

**Checkpoint**: Architecture fully audited, all touchpoints mapped.

---

## Phase 2: User Story 1 — Chat messages resolve without Clerk API call (Priority: P1) 🎯 MVP

**Goal**: Eliminate `clerkClient().users.getUser()` from `src/routes/api/chat.ts`, replacing it with `resolveSupabaseUserId()` — the same fast path every other server function uses.

**Independent Test**: Send a chat message; verify no Clerk API HTTP request in server logs; confirm latency drop.

### Implementation

- [x] T005 [US1] Modify `src/routes/api/chat.ts`: replace `clerkClient` import with `resolveSupabaseUserId` import from `@/integrations/clerk/provisioning.server`
- [x] T006 [US1] Modify `src/routes/api/chat.ts`: replace `clerkClient().users.getUser(clerkUserId)` + `user.externalId` with `await resolveSupabaseUserId(clerkUserId)` (~6 lines changed)
- [x] T007 [US1] Modify `src/routes/api/chat.ts`: remove the `if (!userId)` provisioning guard (handled internally by `resolveSupabaseUserId`)

### Verification

- [x] T008 [US1] Run `rg "clerkClient" src/routes/api/chat.ts` — expect 0 matches
- [x] T009 [US1] Manual test: sign in as existing user, send chat message, verify response succeeds
- [x] T010 [US1] Manual test: check server logs during chat — no Clerk API HTTP requests
- [x] T011 [US1] Manual test: sign in as brand-new user (clear profile), send first chat message, verify `provisionUser()` fires once, then subsequent messages use fast path

**Checkpoint**: Chat endpoint uses fast path. ~150ms latency reduction per message.

---

## Phase 3: User Story 2 — Dead Clerk imports removed (Priority: P2)

**Goal**: Remove unused `clerkClient` / `clerkMiddleware` imports from files that don't need them.

**Independent Test**: `rg "clerkClient" src/ --files-with-matches` returns only `provisioning.server.ts`.

### Implementation

- [x] T012 [P] [US2] Modify `src/server.ts`: remove unused `import { clerkMiddleware } from "@clerk/tanstack-react-start/server"` (line 2)
- [x] T013 [P] [US2] Verify `src/start.ts`: check if `clerkMiddleware` import is used or dead; remove if dead

### Verification

- [x] T014 [US2] Run `rg "clerkClient" src/ --files-with-matches` — expect only `src/integrations/clerk/provisioning.server.ts`
- [x] T015 [US2] Run `rg "clerkMiddleware" src/ --files-with-matches` — expect only `src/start.ts` (if used) or 0 matches (if removed)
- [x] T016 [US2] Verify application starts without import errors: `npm run dev`

**Checkpoint**: No dead Clerk imports remain. Architecture intent is clear from imports alone.

---

## Phase 4: User Story 3 — Account operations remain on Clerk (Priority: P3)

**Goal**: Verify non-regression. No code changes — verification only.

**Independent Test**: Full account operations flow test.

### Verification

- [x] T017 [US3] Manual test: sign in with email/password on `/signin`
- [x] T018 [US3] Manual test: sign up with email on `/signup`, complete email verification
- [x] T019 [US3] Manual test: sign in via social auth (Google/etc.) on `/signin`
- [x] T020 [US3] Manual test: change password on `/student/settings`
- [x] T021 [US3] Manual test: set up TOTP MFA on `/student/settings`
- [x] T022 [US3] Manual test: sign out and sign back in

**Checkpoint**: All account operations work unchanged.

---

## Phase 5: User Story 4 — Architecture documented (Priority: P4)

**Goal**: Spec-kit documentation fully captures the two-tier auth architecture.

**Independent Test**: New developer can read `.specify/` and understand auth boundaries.

### Implementation

- [x] T023 [US4] Create `.specify/specs/auth-routing-restructure/spec.md` with user stories
- [x] T024 [US4] Create `.specify/specs/auth-routing-restructure/plan.md` with architecture analysis
- [x] T025 [US4] Create `.specify/specs/auth-routing-restructure/tasks.md` (this file)

**Checkpoint**: Architecture is documented and discoverable.
