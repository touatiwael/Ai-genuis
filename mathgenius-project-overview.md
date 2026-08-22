# MathGenius — Complete Project Overview

> Generated documentation of the MathGenius codebase: purpose, architecture, every page, every button, the AI Tutor feature deep-dive, database recommendation, and a prioritized roadmap of upgrades.

---

## 1. What is MathGenius?

**MathGenius** is an AI-powered math tutoring platform for K-12 / high-school students, built as a full-stack web application. Its core value proposition:

- A **Socratic AI tutor** (French + Tunisian Arabic) that guides students to solutions instead of handing them the answer.
- A **student workspace** with lessons, practice, progress tracking, profile, and settings.
- A **teacher workspace** with classes, assignments, meetings, analytics, and profile.
- An **admin console** for user, content, and system management.
- **Multilingual UI** (French `fr` + Tunisian Arabic `tn` with RTL support).
- **Math rendering** via KaTeX everywhere the AI speaks.
- **PDF export** of full tutor conversations or individual exercises.
- **MCP (Model Context Protocol) server** exposing tutor capabilities to external AI clients.

### Technology stack

| Layer         | Choice                                                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------ |
| Framework     | **TanStack Start v1** (React 19 + Vite 7, file-based routing)                                          |
| Runtime       | Serverless / Cloudflare Workers (`nodejs_compat`)                                                      |
| Styling       | **Tailwind CSS v4** + shadcn/ui + Framer Motion                                                        |
| Math          | **KaTeX** (`katex` + custom `MathText` component)                                                      |
| AI            | **Vercel AI SDK** (`ai`, `@ai-sdk/react`) via **Lovable AI Gateway** (`google/gemini-3-flash-preview`) |
| Auth          | **Supabase Auth** (Lovable Cloud managed) — email + Google OAuth                                       |
| Database      | **Supabase Postgres** (Lovable Cloud managed) with RLS                                                 |
| PDF           | `jspdf` + `html2canvas` (isolated iframe pipeline)                                                     |
| i18n          | Custom `src/lib/i18n.tsx` (fr + tn)                                                                    |
| MCP           | `@lovable.dev/mcp-js` exposed at `/.mcp/*`                                                             |
| State (local) | `localStorage` stores for threads, admin data, meetings                                                |

---

## 2. Folder map

```
src/
├── routes/                      # File-based routes (auto → routeTree.gen.ts)
│   ├── __root.tsx               # HTML shell, providers, head metadata
│   ├── index.tsx                # Public landing page
│   ├── signin.tsx / signup.tsx  # Auth entry
│   ├── forgot-password.tsx      # Password reset request
│   ├── reset-password.tsx       # Password reset confirm
│   ├── blocked.tsx              # Blocked account screen
│   ├── student.tsx              # Student layout (sidebar + <Outlet/>)
│   ├── student.{index,tutor,lessons,practice,progress,profile,settings}.tsx
│   ├── teacher.tsx              # Teacher layout
│   ├── teacher.{index,classes,assignments,meetings,analytics,profile,settings}.tsx
│   ├── admin.tsx                # Admin layout
│   ├── admin.{index,users,content,system}.tsx
│   ├── api/chat.ts              # POST /api/chat — streaming tutor endpoint
│   ├── [.mcp]/…                 # MCP server routes (list-tools, invoke-tool)
│   ├── [.well-known]/…          # OAuth protected-resource discovery
│   └── mcp.ts                   # MCP entrypoint
├── components/                  # UI primitives (shadcn) + app widgets
│   ├── math-text.tsx            # Renders text with inline/block KaTeX
│   ├── math.tsx                 # Single formula renderer
│   ├── student-sidebar.tsx / teacher-sidebar.tsx / admin-sidebar.tsx
│   ├── admin-notifications.tsx, app-background.tsx, prefs-toggle.tsx
│   └── ui/*                     # Full shadcn set
├── lib/
│   ├── ai-gateway.server.ts     # Lovable AI Gateway provider factory
│   ├── auth.tsx                 # Auth context + hooks
│   ├── i18n.tsx                 # Dictionary + <I18nProvider>, useI18n()
│   ├── theme.tsx                # Light/dark theme provider
│   ├── pdf-export.ts            # KaTeX-aware PDF exporter (iframe → jsPDF)
│   ├── tutor-history.ts         # localStorage threads store
│   ├── practice.functions.ts    # createServerFn practice generators
│   ├── student-data.ts / teacher-data.ts / admin-data.ts / admin-store.ts
│   ├── student-profile.ts / meetings-store.ts
│   ├── mcp/ (index + tools/)    # MCP tool implementations
│   └── error-capture.ts / error-page.ts / lovable-error-reporting.ts
├── integrations/supabase/
│   ├── client.ts (browser)      # publishable key, RLS applies
│   ├── client.server.ts         # service role, .server-only
│   ├── auth-middleware.ts       # requireSupabaseAuth for server fns
│   ├── auth-attacher.ts         # attaches bearer to server fn calls
│   └── types.ts                 # generated types
├── router.tsx / server.ts / start.ts / styles.css
supabase/config.toml             # generated
```

---

## 3. Roles & page map

| Role              | Landing route | Pages                                                                           |
| ----------------- | ------------- | ------------------------------------------------------------------------------- |
| **Public**        | `/`           | `/`, `/signin`, `/signup`, `/forgot-password`, `/reset-password`, `/blocked`    |
| **Student**       | `/student`    | index, `tutor`, `lessons`, `practice`, `progress`, `profile`, `settings`        |
| **Teacher**       | `/teacher`    | index, `classes`, `assignments`, `meetings`, `analytics`, `profile`, `settings` |
| **Admin**         | `/admin`      | index, `users`, `content`, `system`                                             |
| **Machine (MCP)** | `/.mcp/*`     | `list-tools`, `invoke-tool/$tool`, `.well-known/oauth-protected-resource`       |

---

## 4. Page-by-page reference

### 4.1 Public routes

#### `/` — Landing (`src/routes/index.tsx`)

- Hero: badge, headline, subtitle, two CTAs — **"Commencer gratuitement"** (→ `/signup`) and **"J'ai déjà un compte"** (→ `/signin`).
- Feature grid, product screenshots, testimonials, footer.
- Theme toggle and language switcher in the top nav.

#### `/signin` (`src/routes/signin.tsx`)

- Email + password inputs, **Sign in** button → Supabase `signInWithPassword`.
- **Google** button (via `social-auth.tsx`) → Supabase OAuth (redirect back to origin).
- Links: **Forgot password?** → `/forgot-password`, **Create account** → `/signup`.

#### `/signup` (`src/routes/signup.tsx`)

- Email + password + confirm → Supabase `signUp`.
- Google OAuth button. Link back to `/signin`.

#### `/forgot-password`

- Email input, **Send reset link** → Supabase `resetPasswordForEmail`.

#### `/reset-password`

- New password + confirm, **Update password** → Supabase `updateUser`.

#### `/blocked`

- Static screen for suspended accounts; **Sign out** button.

### 4.2 Student workspace (`/student/*`)

Common shell: `student.tsx` renders `<StudentSidebar />` + `<Outlet />` + top bar with theme/lang toggles and profile menu.

#### `/student` (index — dashboard)

- Cards summarizing: last lesson, streak, next assignment.
- Quick links: **Continue tutoring** → `/student/tutor`, **Start practice** → `/student/practice`.

#### `/student/tutor` — **AI Tutor** (deep-dive in §5)

- Sidebar of conversation threads, main chat panel, message composer with attachment button.

#### `/student/lessons`

- List of lesson cards from `student-data.ts`. Click → opens lesson detail dialog / marks progress.

#### `/student/practice`

- Topic selector + difficulty. **Generate practice** button calls the `practice.functions.ts` server function (via `createServerFn`) to stream a new set of questions. Answer inputs + **Check** buttons per item.

#### `/student/progress`

- Charts (`recharts`) of accuracy over time, topics mastered, weekly minutes.

#### `/student/profile`

- Avatar, display name, grade, edit form, **Save** button → `student-profile.ts`.

#### `/student/settings`

- Language, theme, notifications toggles (`prefs-toggle.tsx`). **Sign out** button.

### 4.3 Teacher workspace (`/teacher/*`)

Common shell: `teacher.tsx` with `<TeacherSidebar />`.

#### `/teacher` (index)

- KPI cards: active students, avg mastery, pending assignments.

#### `/teacher/classes`

- List of classes from `teacher-data.ts`. **New class**, **Invite student**, **Remove student** buttons.

#### `/teacher/assignments`

- CRUD for assignments — **New assignment**, **Publish**, **Duplicate**, **Delete**.

#### `/teacher/meetings`

- Uses `meetings-store.ts`. **Schedule meeting** opens dialog; each row has **Join**, **Reschedule**, **Cancel**.

#### `/teacher/analytics`

- Class-level charts, filters, **Export CSV** button.

#### `/teacher/profile` / `/teacher/settings`

- Same shape as student profile / settings.

### 4.4 Admin workspace (`/admin/*`)

Backed by `admin-store.ts` (localStorage) and `admin-data.ts` seed.

#### `/admin` (index)

- System status widgets and **Notifications** panel (`admin-notifications.tsx`).

#### `/admin/users`

- Table of users. Per-row: **Promote**, **Demote**, **Block**, **Unblock**, **Delete**. Filters + search box.

#### `/admin/content`

- Manage lessons/exercises catalog: **Add**, **Edit**, **Publish**, **Archive**.

#### `/admin/system`

- Feature flags, maintenance mode toggle, **Purge cache** button, log viewer.

### 4.5 Machine routes

- `POST /api/chat` — streaming tutor endpoint (see §5).
- `GET /.mcp/list-tools` and `POST /.mcp/invoke-tool/$tool` — MCP server exposing `tutor-ask` and `generate-practice-question`.
- `GET /.well-known/oauth-protected-resource` — OAuth discovery for MCP clients.

---

## 5. AI Tutor — deep dive

File: `src/routes/student.tutor.tsx` + `src/routes/api/chat.ts` + `src/components/math-text.tsx` + `src/lib/pdf-export.ts` + `src/lib/tutor-history.ts`.

### 5.1 Streaming chat

- Client uses **`useChat`** from `@ai-sdk/react` with a `DefaultChatTransport` pointing at `/api/chat` and body `{ lang }`.
- Server handler streams from Lovable AI Gateway model `google/gemini-3-flash-preview` using `streamText` and returns a UI-message stream response.
- System prompt is **Socratic**: guides via short questions, never gives the full solution, uses LaTeX (`$...$` / `$$...$$`), no emojis. Two variants: `SYSTEM_FR` and `SYSTEM_TN`.

### 5.2 Exercise detection (feature added in this project)

- The system prompt tells the model: **only** when the student _explicitly_ asks for an exercise, begin the reply with the exact tag `[EXERCISE]` on the first line, then the statement only (no solution, no detailed hints).
- Client-side, the tutor page checks `/^\s*\[EXERCISE\]/i` on assistant messages; if matched, the tag is stripped and an **Exercise badge** + **action row** are rendered.

### 5.3 Exercise action row (buttons that appear only for exercises)

| Button               | Icon        | Action                                                                                                  |
| -------------------- | ----------- | ------------------------------------------------------------------------------------------------------- |
| **Copy**             | `Copy`      | `navigator.clipboard.writeText(text)` — toast "Copié".                                                  |
| **Similar exercise** | `RefreshCw` | Sends the localized "generate a similar exercise" prompt via `sendMessage`.                             |
| **Correction**       | `Wand2`     | Sends the localized "give the corrected step-by-step solution" prompt.                                  |
| **Download PDF**     | `FileDown`  | Calls `exportBlocksToPdf` with a single block containing the exercise → `mathgenius-exercise-<ts>.pdf`. |

These buttons are **not rendered on normal (non-exercise) assistant answers**.

### 5.4 KaTeX rendering

- `MathText` walks the text and detects `$…$`, `$$…$$`, `\(…\)`, `\[…\]` — everything inside is rendered with `katex.renderToString` (inline vs display). Plain text is escaped and preserves newlines.
- Applied to both regular assistant answers and exercise statements.
- User messages remain plain text.

### 5.5 Thread history sidebar

- `tutor-history.ts` stores threads in `localStorage` (`{ id, title, messages, updatedAt }`).
- Sidebar shows all threads, current one highlighted. Buttons:
  - **New** (`MessageSquarePlus`) — `createThread()`, switches active id.
  - **Delete** (trash icon on hover) — `deleteThread(id)`; if it was active, opens the first remaining or creates a new one.
- On every message change and on stream finish, the client calls `upsertThread(activeId, messages)`.

### 5.6 Attachments

- Paperclip button → hidden `<input type="file" multiple>`.
- 10 MB per-file limit enforced client-side; oversize triggers `toast.error("tutor.file_too_large")`.
- Filenames + sizes are appended to the user message as a bracketed note (`[N attached files: name.ext (12.3 KB)]`). Files themselves are not currently uploaded — the note gives the tutor context.
- Chips with **X** buttons let the user remove attachments before sending.

### 5.7 Composer

- Auto-growing `Textarea`. **Enter** = send, **Shift+Enter** = newline.
- **Send** button (paper-plane icon), disabled while streaming or when there's no text and no attachment.
- While streaming, a three-dot "typing" indicator is shown.

### 5.8 Full-conversation PDF export

- Header **Export PDF** button (`Download` icon) collects every message, strips the `[EXERCISE]` prefix, tags each block with a localized "You" / "AI" label, and calls `exportBlocksToPdf`.
- File name: `mathgenius-tutor-<slug>.pdf`.

### 5.9 PDF export pipeline (`src/lib/pdf-export.ts`)

This is a non-trivial pipeline because Tailwind v4 emits `oklch()` colors that `html2canvas@1.4.1` cannot parse.

1. `mathTextToHtml` converts a chunk of text with LaTeX delimiters into HTML with KaTeX-rendered spans/divs.
2. An **off-screen `<iframe>`** at `left: -10000px` is injected. Only the KaTeX stylesheet from the parent document (`link[href*="katex"]`) and a minimal inline CSS block are injected — the app's Tailwind CSS never enters the iframe, so no `oklch()` leaks.
3. Wait for `readystate=complete` and `document.fonts.ready`, then measure `scrollHeight` and snapshot with `html2canvas` at `scale: 2`, `useCORS: true`.
4. Paginate the canvas into A4 slices, draw each slice into `jsPDF`, and `pdf.save(fileName)`.

Symptom this fixed: the earlier "Impossible d'exporter la conversation" toast triggered when `html2canvas` walked oklch color styles.

### 5.10 Server prompt rules (excerpt)

```
Tu es un tuteur socratique de mathématiques... jamais la solution complète d'un coup.
Utilise LaTeX pour les formules ($...$ ou $$...$$). N'utilise aucun emoji. Réponds en français.
IMPORTANT: Quand (et seulement quand) l'élève te demande explicitement de générer/donner
un exercice, commence ta réponse par la balise exacte [EXERCISE] sur la toute première ligne,
puis écris uniquement l'énoncé (sans correction, sans indice détaillé).
```

A parallel Tunisian-Arabic version (`SYSTEM_TN`) is used when `lang === "tn"`.

---

## 6. Auth & security

- **Supabase Auth** via Lovable Cloud. Client at `@/integrations/supabase/client`.
- Server functions use `.middleware([requireSupabaseAuth])`; a client `functionMiddleware` in `src/start.ts` attaches the bearer.
- Protected pages should live under an `_authenticated` layout gate — currently the codebase uses a lightweight `auth.tsx` context; formalizing this gate is a P0 upgrade (see §10).
- **Roles must be stored in a separate `user_roles` table**, never on `profiles`. A `has_role(uuid, app_role)` `SECURITY DEFINER` function is the canonical check pattern used in RLS policies.
- Every `public` table needs explicit `GRANT` statements to `authenticated` (and `service_role`), plus RLS enabled and policies written.

---

## 7. Internationalization

- Two languages: **fr** (LTR) and **tn** — Tunisian Arabic (RTL).
- `src/lib/i18n.tsx` exports `useI18n()` with `t(key, vars?)` and `lang`, `setLang`.
- CI check: `scripts/check-i18n.mjs` catches missing keys across dictionaries.
- Font stack includes `Inter`, `Space Grotesk`, `JetBrains Mono`; RTL-aware Tailwind classes are used in student/teacher sidebars.

---

## 8. MCP server

- Route group `src/routes/[.mcp]/` exposes the tutor to any MCP-capable client (e.g., Claude Desktop, IDE integrations).
- Tools:
  - **`tutor-ask`** (`src/lib/mcp/tools/tutor-ask.ts`) — ask the Socratic tutor a math question.
  - **`generate-practice-question`** (`src/lib/mcp/tools/generate-practice-question.ts`) — generate a practice item for a topic/difficulty.
- OAuth protected-resource metadata served at `/.well-known/oauth-protected-resource`.

---

## 9. Database recommendation

### Current setup — recommended path

You are on **Lovable Cloud**, which provisions a managed **Supabase Postgres** with built-in Auth (email + OAuth), Row-Level Security, Storage, Realtime, and Edge Functions. All existing wiring (`@/integrations/supabase/*`, `requireSupabaseAuth`, `has_role`, generated types) targets this backend.

**Strong recommendation: keep Lovable Cloud** as the primary database. You get:

- Postgres 15 with `pgcrypto`, `pg_cron`, `pgvector` available.
- Free managed Auth + JWT that the app already consumes.
- RLS policies enforce access at the DB layer.
- Storage buckets ready for attachment uploads (see P0 upgrade #4).

### If you must use Neon

Neon is also Postgres, so schemas port cleanly, but you lose the managed Auth, RLS-with-`auth.uid()`, Storage, and Realtime that this codebase assumes. To adopt Neon you would need to:

1. Add an external auth provider — **Clerk**, **Auth.js/NextAuth**, or **WorkOS**.
2. Reimplement `auth.uid()` in policies by passing the user id through app-level checks (Neon supports RLS but not the Supabase JWT/`auth.uid()` helper).
3. Replace Supabase Storage with **UploadThing**, **S3/R2**, or Neon-adjacent object storage.
4. Replace `supabase.auth.*` calls in `signin.tsx`, `signup.tsx`, `forgot-password.tsx`, `reset-password.tsx`, and `social-auth.tsx`.
5. Regenerate types via `drizzle-kit` or `prisma` instead of the Supabase CLI.

A **pragmatic hybrid** if you love Neon's branching: keep Supabase for auth + realtime, put analytical/reporting tables on Neon and connect via a server function.

### Suggested schema (Postgres, works on either)

```sql
create type app_role as enum ('student','teacher','admin');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  grade text,
  locale text default 'fr',
  created_at timestamptz default now()
);

create table user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  unique (user_id, role)
);

create table tutor_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  lang text default 'fr',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table tutor_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references tutor_threads(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  parts jsonb not null,       -- UIMessage.parts
  is_exercise boolean default false,
  created_at timestamptz default now()
);

create table exercises (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid references tutor_threads(id) on delete set null,
  author_id uuid references auth.users(id),
  topic text,
  difficulty smallint,
  statement_md text not null,
  solution_md text,
  created_at timestamptz default now()
);

create table exercise_attempts (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references exercises(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  answer_md text,
  is_correct boolean,
  ai_feedback_md text,
  created_at timestamptz default now()
);

create table classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  invite_code text unique
);

create table class_members (
  class_id uuid references classes(id) on delete cascade,
  student_id uuid references auth.users(id) on delete cascade,
  primary key (class_id, student_id)
);

create table assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes(id) on delete cascade,
  title text not null,
  due_at timestamptz,
  exercise_ids uuid[] not null default '{}',
  published boolean default false
);

create table meetings (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references classes(id) on delete cascade,
  teacher_id uuid not null references auth.users(id),
  starts_at timestamptz not null,
  join_url text
);

create table progress_events (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,     -- 'lesson_completed','exercise_solved','tutor_message'
  metadata jsonb,
  created_at timestamptz default now()
);
```

Don't forget: `GRANT` statements for every table and RLS policies scoped by `auth.uid()` and `has_role(auth.uid(),'teacher'|'admin')`.

---

## 10. Recommended upgrades (prioritized)

### P0 — must-do foundation

1. **Persist tutor threads to Postgres.** Today `tutor-history.ts` uses `localStorage`, so history is lost across devices and can't be reviewed by teachers. Migrate to `tutor_threads` + `tutor_messages` (schema in §9) with a `createServerFn` CRUD API.
2. **Wire real auth gates.** Move all `student.*`, `teacher.*`, `admin.*` files under an `_authenticated` layout that redirects unauthenticated users to `/signin`. Add a role check in the loader that redirects wrong-role users.
3. **RLS + GRANT on every table.** Nothing ships to production without policies. Use the `has_role` pattern for teacher/admin scopes.
4. **Real file upload for attachments.** Store attachments in Supabase Storage bucket `tutor-attachments`, pass signed URLs to the model (Gemini supports image + PDF inputs).
5. **Error and NotFound boundaries** on every route with a loader + `defaultErrorComponent` on the router.
6. **Per-route SEO `head()`** with unique titles, descriptions, `og:title`, `og:description`, and (leaf routes only) `og:image`.

### P1 — product depth

7. **Structured exercise model.** Instead of a `[EXERCISE]` string tag, have the model emit a JSON tool-call (`create_exercise({topic, difficulty, statement, solution, hints[]})`) and store it in `exercises`. Enables retry, spaced-repetition, and teacher curation.
8. **Correction as steps, not free text.** Model returns an ordered array of steps; UI renders them collapsible with "reveal next step" — preserves the Socratic feel.
9. **Feedback loop.** 👍 / 👎 + optional text on each assistant message → `message_feedback` table → fine-tuning / prompt evals.
10. **Teacher review queue.** Teachers see recent exercises for their students, can flag, edit, or push to an assignment.
11. **Handwriting / photo input.** Accept image uploads, run through Gemini vision to transcribe hand-written math → feed as LaTeX to the tutor.

### P2 — engagement & analytics

12. **Assignment engine.** Teacher composes assignment from `exercises`, students receive on `/student/lessons`, AI auto-grades attempts, results flow into `/teacher/analytics`.
13. **Spaced-repetition practice.** SM-2 / FSRS scheduling on `exercise_attempts`; `/student/practice` becomes an adaptive review session.
14. **Real analytics dashboards.** Replace mock `teacher-data.ts` with SQL views: mastery per topic, time-on-task, streaks, at-risk students.
15. **Full-class PDF/CSV export.**
16. **Realtime co-solving.** Supabase Realtime channel per meeting for shared whiteboard + tutor in a group session.

### P3 — polish & monetization

17. **Voice input (STT)** via Lovable AI Gateway, and **spoken hints (TTS)**.
18. **Progressive Web App**: installable, offline reading of past threads.
19. **Stripe billing** with tiers (free / student pro / classroom).
20. **Curriculum packs** (French Baccalauréat, Tunisian programme, IB, etc.) versioned in `content`.
21. **Automated evals** on tutor prompts (regression tests against a set of student turns → grade the Socratic quality).
22. **Accessibility pass** — full keyboard nav, ARIA on the exercise action row, high-contrast theme, screen-reader announcements for streaming tokens.

---

## 11. Known limitations & tech debt

- Most teacher/admin pages read from **in-memory / localStorage stores** (`teacher-data.ts`, `admin-store.ts`, `meetings-store.ts`) — no DB persistence yet.
- No automated tests (`vitest` present via bunx but no `test/` directory).
- Attachments are advertised to the model as filenames only, not uploaded.
- No error/notFound components on individual routes.
- `og:image` not set on leaf routes.
- I18n only covers fr + tn; adding en/ar-msa needs a dictionary pass + `check-i18n.mjs` update.
- `html2canvas@1.4.1` is unmaintained — plan a migration to `dom-to-image-more` or `@react-pdf/renderer` for the PDF path when time permits.

---

## 12. Appendix

### npm scripts

| Script               | What it does                                         |
| -------------------- | ---------------------------------------------------- |
| `bun dev`            | Vite dev server (default port 8080).                 |
| `bun run build`      | Production build.                                    |
| `bun run build:dev`  | Development-mode build (used for preview prerender). |
| `bun preview`        | Serve the built output.                              |
| `bun run lint`       | ESLint + `check-i18n.mjs`.                           |
| `bun run check:i18n` | Detect missing keys across `fr`/`tn`.                |
| `bun run format`     | Prettier over the repo.                              |

### Environment variables (set via Lovable Cloud)

- `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID` (auto).
- `LOVABLE_API_KEY` — required server-side for the AI Gateway (`/api/chat`).
- Anything else you add must go through the `secrets` tool, never checked into `.env`.

### Key files to know

| Concern                    | File                           |
| -------------------------- | ------------------------------ |
| AI tutor UI                | `src/routes/student.tutor.tsx` |
| AI tutor server prompt     | `src/routes/api/chat.ts`       |
| KaTeX rendering            | `src/components/math-text.tsx` |
| PDF export                 | `src/lib/pdf-export.ts`        |
| Thread persistence (local) | `src/lib/tutor-history.ts`     |
| Translations               | `src/lib/i18n.tsx`             |
| Auth context               | `src/lib/auth.tsx`             |
| Server middleware wiring   | `src/start.ts`                 |
| MCP tools                  | `src/lib/mcp/tools/*.ts`       |

---

_End of overview._
