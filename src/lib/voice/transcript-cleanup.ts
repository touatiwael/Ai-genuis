/**
 * Transcript cleanup for Tunisian Derja math dictation.
 *
 * The current STT (Gemini) is excellent for conversational Derja but tends to
 * verbalize math notation, which breaks the math tutor downstream:
 *
 *   - reads "=" as "إيغال" (Derja transliteration of "equal")
 *   - reads variable letters as their Arabic letter name: "إف" instead of "f"
 *   - reads digits as Derja number words: "واحد" instead of "1"
 *   - drops the "of" in "f of x" so it sounds like "f d/dx"
 *
 * This pass converts the most common verbal patterns back to symbolic form
 * so the AI tutor receives actual math notation.
 *
 * Example:
 *   in:  "نحبك تعمل لي ديفي متاع إف دو إكس إيغال واحد مع اثنين مع ثلاثة إكس"
 *   out: "نحبك تعمل لي ديريفاتيف متاع f(x) = 1 + 2 + 3 x"
 *
 * The pass is conservative: it only touches high-confidence patterns and is
 * a no-op on already-symbolic text. It is intended for `lang === "tn"` only.
 */

// Word-boundary helper that handles Arabic letters correctly. Standard `\b`
// only matches ASCII word chars; we want any script letter or digit to be a
// "word" so we don't accidentally match the middle of a longer word.
function wordMatch(word: string): RegExp {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(
    `(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`,
    "gu",
  );
}

function wordMatchPattern(pattern: string): RegExp {
  return new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${pattern})(?![\\p{L}\\p{N}])`,
    "gu",
  );
}

const DIGIT_WORDS: Record<string, string> = {
  "صفر": "0",
  "واحد": "1", "واحدة": "1",
  "زوج": "2", "اثنين": "2", "ثنين": "2", "اثنان": "2",
  "تلاتة": "3", "تلات": "3", "ثلاثة": "3",
  "أربعة": "4", "أربع": "4", "اربعة": "4",
  "خمسة": "5", "خمس": "5",
  "ستة": "6", "ست": "6",
  "سبعة": "7", "سبع": "7",
  "ثمانية": "8", "ثمان": "8", "تمنية": "8",
  "تسعة": "9", "تسع": "9",
  "عشرة": "10",
  "حداش": "11", "تناش": "12", "تلتاش": "13", "اربتاش": "14",
  "خمتش": "15", "ساتاش": "16", "سبعتاش": "17", "تمنتاش": "18", "تسعتاش": "19",
  "عشرين": "20", "تلاتين": "30", "أربعين": "40", "اربعين": "40",
  "خمسين": "50", "خميسين": "50", "ستين": "60", "سبعين": "70",
  "ثمانين": "80", "تمانين": "80", "تسعين": "90",
  "مية": "100", "ميتين": "200", "ألف": "1000", "ألفين": "2000",
};

const VAR_NAMES: Record<string, string> = {
  "إف": "f", "جي": "g", "أتش": "h", "إكس": "x", "واي": "y", "زاد": "z",
  "كاف": "k", "بي": "p", "كيو": "q", "آر": "r", "إس": "s", "تي": "t",
  "يو": "u", "في": "v", "دبليو": "w",
};

const NUMBER_WORD_PATTERN = Object.keys(DIGIT_WORDS)
  .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  .join("|");
const VAR_PATTERN = Object.keys(VAR_NAMES)
  .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  .join("|");

export function cleanupDerjaMathTranscript(input: string): string {
  if (!input) return input;
  let text = input;

  // 1. Compound Derja words first, before they get split by later rules.
  text = text.replace(wordMatch("ديفي"), "ديريفاتيف");
  text = text.replace(wordMatch("إنتغرال"), "إنتجرال");

  // 2. "إيغال" / "يساوي" / "يغول" -> "="
  text = text.replace(
    wordMatchPattern("(إيغال|يغول|يساوي|ساوي|إيغوال|يغولو)"),
    "=",
  );

  // 3. "مقسوم على" -> "/"
  text = text.replace(wordMatch("مقسوم على"), "/");
  text = text.replace(wordMatch("مقسوم"), "/");

  // 4. "الجذر التربيعي متاع" / "الجذر التربيعي" -> "√"
  text = text.replace(wordMatch("الجذر التربيعي متاع"), "√");
  text = text.replace(wordMatch("الجذر التربيعي"), "√");

  // 5. "ضرب" -> "×"
  text = text.replace(wordMatch("ضرب"), "×");

  // 6. "ناقص" / "مينوس" -> "-"
  text = text.replace(
    wordMatchPattern("(ناقص|مينوس)"),
    "-",
  );

  // 7. "زائد" / "بلوس" -> "+"
  text = text.replace(
    wordMatchPattern("(زائد|بلوس|بْلوس)"),
    "+",
  );

  // 8. Function notation (Arabic form, before letter-name pass): "إف دو إكس"
  //    or "إف دي إكس" or "إف of إكس" -> "f(x)" / "g(x)" / "h(x)".
  const fnPrePattern = new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${VAR_PATTERN})\\s+(?:دو|دي|of|أوف|ذا)\\s+(?:${VAR_PATTERN})(?![\\p{L}\\p{N}])`,
    "gu",
  );
  text = text.replace(fnPrePattern, (match) => {
    // The function-arg form (e.g. "إف(إكس)") is left to step 12 to convert
    // the inner variable.
    return match.replace(/\s+(?:دو|دي|of|أوف|ذا)\s+/, "(") + ")";
  });

  // 9. "مع" (with) between two number words -> "+"
  const plusPattern = new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${NUMBER_WORD_PATTERN})\\s+مع\\s+(?:${NUMBER_WORD_PATTERN})(?![\\p{L}\\p{N}])`,
    "gu",
  );
  text = text.replace(plusPattern, (whole) => {
    const parts = whole.split(/\s+مع\s+/);
    return `${DIGIT_WORDS[parts[0]] ?? parts[0]} + ${DIGIT_WORDS[parts[1]] ?? parts[1]}`;
  });

  // 10. Number words -> digits (longest keys first to avoid partial matches).
  const sortedNumberWords = Object.entries(DIGIT_WORDS).sort(
    (a, b) => b[0].length - a[0].length,
  );
  for (const [word, digit] of sortedNumberWords) {
    text = text.replace(wordMatch(word), digit);
  }

  // 11. Arabic letter names for math variables -> Latin letters.
  const sortedVarNames = Object.entries(VAR_NAMES).sort(
    (a, b) => b[0].length - a[0].length,
  );
  for (const [word, letter] of sortedVarNames) {
    text = text.replace(wordMatch(word), letter);
  }

  // 12. Function notation (Latin form, after letter-name pass): "f of x" -> "f(x)"
  text = text.replace(
    /\b([fgh])\s+(?:دو|دي|of|أوف|ذا)\s+([xyztuvw])\b/g,
    (_, lhs, rhs) => `${lhs}(${rhs})`,
  );

  // 13. Bare "f x" / "g y" / "h z" reads as multiplication: "f x" -> "f·x"
  text = text.replace(
    /\b([fghkpqrvwxyz])\s+([xyztuvw])\b/g,
    (_, lhs, rhs) => `${lhs}·${rhs}`,
  );

  // 14. Stray "مع" tokens between two digits -> "+"
  text = text.replace(/(\d)\s+مع\s+(\d)/g, "$1 + $2");

  // 15. Collapse whitespace.
  text = text.replace(/\s+/g, " ").trim();
  return text;
}
