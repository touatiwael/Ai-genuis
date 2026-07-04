
# Student platform overhaul

Big change set. I'll enable Lovable Cloud (database, auth, storage, edge/AI) to power practice generation, profile pictures, settings actions, and tutor history — no external accounts needed.

## 1. Shared homepage background everywhere
- Extract the homepage's animated/gradient background into `src/components/AppBackground.tsx`.
- Mount it in `__root.tsx` (behind `<Outlet />`) so every route — auth pages, student, teacher, admin — shares it.
- Remove per-route background wrappers that conflict.

## 2. Students-only platform + no emojis
- Update marketing copy on `/` to state the platform is dedicated to students.
- Remove teacher/admin CTAs from public nav (keep routes reachable via direct URL for now).
- Strip all emoji characters (audit: `student-data.ts`, `student.practice.tsx`, any icons using emoji) and replace with `lucide-react` icons (Trophy, Target, Flame, Award).
- Add a lint-style guard comment in `AGENTS`/README note: no emoji in UI copy.

## 3. Full Tunisian (tn) localization
- Expand `src/lib/i18n.tsx` dictionary to cover every user-facing string across all routes (nav, sidebar, buttons, headings, form labels, toasts, empty states).
- Load an Arabic-optimized font (e.g. `Noto Naskh Arabic` or `IBM Plex Sans Arabic`) via `<link>` in `__root.tsx`; expose `--font-arabic` in `styles.css`.
- Root element gets `dir={dir}` and a `lang-tn` class when tn is active; `lang-tn` swaps to the Arabic font stack and mirrors layout-sensitive utilities (use `ltr:`/`rtl:` Tailwind variants; flip sidebar side, chevrons, margins).
- Refactor components to read strings via `t(...)` instead of hardcoded French/English.

## 4. Sidebar refresh
- Widen `--sidebar-width` (e.g. 16rem → 18rem) and bump icon size (h-4 → h-5, labels text-sm → text-base).
- Replace the current "Sign out" button in the sidebar footer with a **profile avatar** trigger.
- Clicking the avatar opens a shadcn `DropdownMenu` with hover states:
  - Profile
  - Settings
  - Sign out
- Sidebar mirrors correctly in RTL (right-aligned in tn mode).

## 5. Profile page (`/student/profile`)
- New route with a form:
  - Avatar upload/change/remove (Cloud Storage bucket `avatars`, RLS: owner-only).
  - School / college / university (select).
  - Class/field (conditional text field, only when institution requires it).
  - Age (number).
  - Gender (male / female radio).
- Data persisted in a `profiles` table (`user_id` FK to `auth.users`, auto-created via trigger on signup).

## 6. Settings page (`/student/settings`)
- Change password (Supabase `updateUser({ password })`).
- Change email (Supabase `updateUser({ email })` with confirmation flow).
- Send report form (subject + message) → inserted into a `reports` table for admin review.
- Sign out button at the bottom.

## 7. AI Practice page (`/student/practice`)
- Replace static content with a single primary CTA: **"Start practicing now"** (translated in tn).
- On click, call a `createServerFn` `generatePracticeQuestion` that:
  - Reads the student's current XP from `profiles`/`student_stats`.
  - Maps XP → difficulty tier (0–100 easy, 100–500 medium, 500–1500 hard, 1500+ expert).
  - Calls Lovable AI Gateway (`google/gemini-3-flash-preview`) with structured output: `{ question, choices[4], correctIndex, explanation, difficulty }`.
- UI shows the question, 4 answer buttons, disables after selection, reveals correct answer + explanation.
- Correct answer → award XP (scaled by difficulty). Wrong answer → subtract XP (smaller amount, never below 0).
- "Next question" button generates another one.
- All XP mutations happen in a server function (source of truth in DB).

## 8. AI Tutor page (`/student/tutor`) — chat history
- Left column: list of past conversations (title = first user message, timestamp), "New chat" button on top.
- Selecting a conversation loads its messages and continues the thread (same `id` passed to `useChat`).
- Route becomes `/student/tutor/$threadId`; `/student/tutor` creates a new thread and redirects.
- Tables: `tutor_threads` (id, user_id, title, created_at), `tutor_messages` (id, thread_id, role, content, created_at). RLS: owner-only.
- Existing `/api/chat` streaming route persists user + assistant messages tied to the active thread.
- In RTL/tn, history panel moves to the right.

## Technical notes
- **Backend (Lovable Cloud):**
  - Tables: `profiles`, `student_stats` (xp, streak), `practice_attempts` (question, chosen, correct, xp_delta), `tutor_threads`, `tutor_messages`, `reports`. All with RLS `auth.uid() = user_id` + explicit `GRANT`s.
  - Storage bucket: `avatars` (public read, owner write).
  - Trigger: `handle_new_user()` inserts into `profiles` + `student_stats` on signup.
- **Server functions** (`src/lib/*.functions.ts`):
  - `generatePracticeQuestion`, `submitPracticeAnswer`, `updateProfile`, `uploadAvatarUrl`, `submitReport`, `listTutorThreads`, `createTutorThread`.
  - All protected with `requireSupabaseAuth`.
- **AI:** Lovable AI Gateway via `createLovableAiGatewayProvider`, model `google/gemini-3-flash-preview`, structured output via `Output.object` (no schema bounds — enforce lengths in prompt + code).
- **i18n coverage:** add `t()` keys for every screen; missing key falls back to French to avoid blank strings.

## Out of scope (ask before adding)
- Teacher/admin pages beyond background unification.
- Voice input, image uploads inside tutor chat.
- Public leaderboard for XP.

## Open question
Should the AI generate practice questions in the currently selected UI language (fr vs tn Arabic script), or always in French with tn UI chrome? I'll default to matching the UI language unless you say otherwise.
