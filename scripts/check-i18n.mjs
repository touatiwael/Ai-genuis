#!/usr/bin/env node
/**
 * i18n literal guard.
 *
 * Scans dashboard/route/sidebar files for user-facing string literals that
 * are NOT routed through the `t()` translation helper. Fails (exit 1) when
 * any offending literal is found so it can gate CI.
 *
 * Scope (files scanned):
 *   - src/routes/student.*.tsx
 *   - src/routes/teacher.*.tsx
 *   - src/components/student-sidebar.tsx
 *   - src/components/teacher-sidebar.tsx
 *
 * What is flagged:
 *   1. JSX text children containing 2+ consecutive letters, e.g. `<p>Hello</p>`
 *   2. String-literal values on translatable attributes:
 *      placeholder, title, aria-label, alt, label, description,
 *      tooltip, subject
 *   3. toast(...) / toast.error(...) / toast.success(...) / toast.info(...)
 *      / toast.warning(...) whose first arg is a plain string literal.
 *
 * Skipped:
 *   - Everything under src/components/ui/**
 *   - Values coming from `t(...)`, template expressions, or variables
 *   - Route file `head()` meta (page <title>, description) — those are
 *     document metadata, not in-app copy.
 *   - Strings listed in ALLOWLIST below (brand, symbols, identifiers)
 *
 * The check is intentionally strict: any literal that looks like copy in a
 * dashboard must either use t() or be explicitly allowlisted here.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname);

const TARGET_GLOBS = [
  {
    dir: "src/routes",
    match: (f) =>
      /^student\..+\.tsx$/.test(f) ||
      /^teacher\..+\.tsx$/.test(f) ||
      f === "student.tsx" ||
      f === "teacher.tsx",
  },
  {
    dir: "src/components",
    match: (f) => f === "student-sidebar.tsx" || f === "teacher-sidebar.tsx",
  },
];

// Strings that are allowed to appear as literals (brand names, symbols,
// identifiers, unit tokens, etc.). Keep this list tight.
const ALLOWLIST = new Set([
  "MathGenius",
  "MathGenius AI",
  "AI",
  "XP",
  "∑",
  "//",
  "/",
  ":",
  "·",
  "—",
  "-",
  "+",
  "%",
]);

// Translatable JSX attributes whose string-literal values must go through t().
const TRANSLATABLE_ATTRS = new Set([
  "placeholder",
  "title",
  "aria-label",
  "alt",
  "label",
  "description",
  "tooltip",
  "subject",
]);

// Toast-style call sites that must receive a translated string.
const TOAST_CALL_RE =
  /\btoast(?:\.(?:error|success|info|warning|message))?\s*\(\s*(['"])((?:\\.|(?!\1).)*)\1/g;

// Match >text< between JSX tags (non-greedy, single line). The closing `<`
// must be followed by `/` or a letter so that TS comparison operators like
// `a > 0 && b < 1` are not mis-detected as JSX text.
const JSX_TEXT_RE = />([^<>{}\n]+?)<(?=[A-Za-z/])/g;

// Match `attr="value"` or `attr='value'`.
const ATTR_RE = /([a-zA-Z][a-zA-Z0-9-]*)\s*=\s*(['"])((?:\\.|(?!\2).)*)\2/g;

function walk(dir, matcher, out) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      // Skip nested ui/ folder etc — we already opt in by matcher at the top level.
      continue;
    }
    if (matcher(name)) out.push(full);
  }
}

function collectFiles() {
  const files = [];
  for (const { dir, match } of TARGET_GLOBS) {
    walk(join(ROOT, dir), match, files);
  }
  return files;
}

// Strip line + block comments so commented-out copy doesn't trigger.
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

// A literal is "translatable copy" if it contains 2+ consecutive letters
// (ASCII or Unicode). Whitespace/punct/digit-only strings are ignored.
function isCopy(str) {
  const trimmed = str.trim();
  if (!trimmed) return false;
  if (ALLOWLIST.has(trimmed)) return false;
  // Pure numeric / punctuation / single-char → not copy.
  if (!/\p{L}{2,}/u.test(trimmed)) return false;
  return true;
}

function lineOf(src, index) {
  return src.slice(0, index).split("\n").length;
}

function findIssues(file) {
  const raw = readFileSync(file, "utf8");
  const src = stripComments(raw);
  const issues = [];

  // 1) JSX text children.
  for (const m of src.matchAll(JSX_TEXT_RE)) {
    const text = m[1];
    if (!isCopy(text)) continue;
    // Skip obvious HTML/JS artefacts like closing bracket sequences.
    issues.push({
      line: lineOf(src, m.index ?? 0),
      kind: "jsx-text",
      value: text.trim(),
    });
  }

  // 2) Translatable attribute literals.
  for (const m of src.matchAll(ATTR_RE)) {
    const [, attr, , value] = m;
    if (!TRANSLATABLE_ATTRS.has(attr)) continue;
    if (!isCopy(value)) continue;
    issues.push({
      line: lineOf(src, m.index ?? 0),
      kind: `attr:${attr}`,
      value,
    });
  }

  // 3) toast(...) string literals.
  for (const m of src.matchAll(TOAST_CALL_RE)) {
    const value = m[2];
    if (!isCopy(value)) continue;
    issues.push({
      line: lineOf(src, m.index ?? 0),
      kind: "toast",
      value,
    });
  }

  return issues;
}

const files = collectFiles();
let total = 0;
const report = [];
for (const file of files) {
  const issues = findIssues(file);
  if (issues.length === 0) continue;
  total += issues.length;
  report.push({ file: relative(ROOT, file), issues });
}

if (total === 0) {
  console.log(`i18n check: OK (${files.length} files scanned, 0 hardcoded literals)`);
  process.exit(0);
}

console.error(`i18n check: FAIL — ${total} hardcoded literal(s) in ${report.length} file(s)`);
console.error(
  "Wrap each string in t('key.path') or add it to scripts/check-i18n.mjs ALLOWLIST if truly untranslatable.\n",
);
for (const { file, issues } of report) {
  console.error(`  ${file}`);
  for (const it of issues) {
    console.error(`    ${String(it.line).padStart(4)}: [${it.kind}] ${JSON.stringify(it.value)}`);
  }
}
process.exit(1);
