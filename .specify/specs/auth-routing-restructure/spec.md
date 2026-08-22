# Feature Specification: Auth Routing Restructure

**Feature Branch**: `auth-routing-restructure`

**Created**: 2026-08-20

**Status**: Draft

**Input**: User description: "Restructure authentication logic so account-level operations (password, email, MFA, sign in/out) route through Clerk, while all data operations (lessons, threads, exercises, meetings, etc.) resolve the user from the local DB and query Supabase directly—no Clerk API round-trip. Preserve existing frontend UI entirely."

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Chat messages resolve without Clerk API call (Priority: P1)

A student sends a chat message to the AI tutor. The server authenticates their Clerk JWT, resolves their Supabase UUID from the local `profiles` table, and processes the message — without making an HTTP round-trip to the Clerk Backend API.

**Why this priority**: The chat endpoint (`/api/chat`) is the highest-traffic authenticated endpoint and currently makes a `clerkClient().users.getUser()` call on every single message, adding ~100-200ms latency. This is the only endpoint that violates the intended architecture.

**Independent Test**: Send a chat message as a provisioned user and verify no Clerk API HTTP request is made during the flow. Measure latency before/after.

**Acceptance Scenarios**:

1. **Given** a provisioned user with a `profiles` row, **When** they send a chat message, **Then** the server resolves their `userId` from `profiles.clerk_user_id` without calling `clerkClient().users.getUser()`, and the response latency drops by ~100-200ms.
2. **Given** a brand-new user whose webhook hasn't fired yet, **When** they send their first chat message, **Then** `provisionUser()` is called once (which does hit the Clerk API), and subsequent messages use the fast path.
3. **Given** a user is not authenticated, **When** they call `/api/chat`, **Then** they receive a 401 response.

---

### User Story 2 - Dead Clerk imports removed (Priority: P2)

Developer opens the codebase and can verify that `clerkClient` is only imported in files that legitimately need it (provisioning and webhook), not in data-path files.

**Why this priority**: Dead imports cause confusion for future developers, bloat bundles, and make the architecture harder to reason about. Low effort, high clarity.

**Independent Test**: Run `rg "clerkClient" src/ --files-with-matches` and verify results are only `provisioning.server.ts`.

**Acceptance Scenarios**:

1. **Given** the `server.ts` file, **When** checked for `clerkMiddleware` imports, **Then** the unused import is absent.
2. **Given** the codebase after changes, **When** `rg "clerkClient" src/` is run, **Then** only `integrations/clerk/provisioning.server.ts` appears (no `chat.ts`, no other data modules).

---

### User Story 3 - Account operations remain on Clerk (Priority: P3)

A user changes their password, sets up MFA, or signs in via social auth. These operations continue to work exactly as before through Clerk's headless JS SDK, with zero UI changes.

**Why this priority**: This is a non-regression requirement. The restructure must not break account-level operations. No code changes needed — this is a verification-only story.

**Independent Test**: Sign in, change password, set up TOTP MFA, sign out, sign back in via social auth. All must work.

**Acceptance Scenarios**:

1. **Given** a user on the signin page, **When** they sign in with email/password, **Then** `useSignIn()` works and they reach their dashboard.
2. **Given** a signed-in user on the settings page, **When** they set up TOTP MFA, **Then** `user.createTOTP()` works and MFA is activated on Clerk.
3. **Given** a user on the signin page, **When** they click a social login button, **Then** `signIn.authenticateWithRedirect()` works and they reach their dashboard.

---

### User Story 4 - Architecture documented (Priority: P4)

A new developer joining the project can read a single document and understand: which operations go through Clerk, which go directly to Supabase, why, and where the boundaries are.

**Why this priority**: The two-tier pattern is implicit in the current code. Making it explicit prevents future regressions where someone adds another Clerk API call in a data path.

**Independent Test**: Read the added architecture documentation and verify it matches the actual code paths.

**Acceptance Scenarios**:

1. **Given** the `.specify` directory, **When** a developer reads the spec, **Then** they understand the auth routing split without reading source code.
