// Standalone test of the Derja math transcript cleanup. Run: node scratch/test-cleanup.mjs
// Mirrors src/lib/voice/transcript-cleanup.ts

function wordMatch(word) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "gu");
}
function wordMatchPattern(pattern) {
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${pattern})(?![\\p{L}\\p{N}])`, "gu");
}

const DIGIT_WORDS = {
  "صفر":"0","واحد":"1","واحدة":"1","زوج":"2","اثنين":"2","ثنين":"2","اثنان":"2",
  "تلاتة":"3","تلات":"3","ثلاثة":"3","أربعة":"4","أربع":"4","اربعة":"4",
  "خمسة":"5","خمس":"5","ستة":"6","ست":"6","سبعة":"7","سبع":"7",
  "ثمانية":"8","ثمان":"8","تمنية":"8","تسعة":"9","تسع":"9",
  "عشرة":"10","حداش":"11","تناش":"12","تلتاش":"13","اربتاش":"14",
  "خمتش":"15","ساتاش":"16","سبعتاش":"17","تمنتاش":"18","تسعتاش":"19",
  "عشرين":"20","تلاتين":"30","أربعين":"40","اربعين":"40",
  "خمسين":"50","خميسين":"50","ستين":"60","سبعين":"70",
  "ثمانين":"80","تمانين":"80","تسعين":"90",
  "مية":"100","ميتين":"200","ألف":"1000","ألفين":"2000",
};
const VAR_NAMES = {
  "إف":"f","جي":"g","أتش":"h","إكس":"x","واي":"y","زاد":"z",
  "كاف":"k","بي":"p","كيو":"q","آر":"r","إس":"s","تي":"t","يو":"u","في":"v","دبليو":"w",
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NUMBER_WORD_PATTERN = Object.keys(DIGIT_WORDS).map(esc).join("|");
const VAR_PATTERN = Object.keys(VAR_NAMES).map(esc).join("|");

function cleanup(input) {
  if (!input) return input;
  let text = input;
  text = text.replace(wordMatch("ديفي"), "ديريفاتيف");
  text = text.replace(wordMatch("إنتغرال"), "إنتجرال");
  text = text.replace(wordMatchPattern("(إيغال|يغول|يساوي|ساوي|إيغوال|يغولو)"), "=");
  text = text.replace(wordMatch("مقسوم على"), "/");
  text = text.replace(wordMatch("مقسوم"), "/");
  text = text.replace(wordMatch("الجذر التربيعي متاع"), "√");
  text = text.replace(wordMatch("الجذر التربيعي"), "√");
  text = text.replace(wordMatch("ضرب"), "×");
  text = text.replace(wordMatchPattern("(ناقص|مينوس)"), "-");
  text = text.replace(wordMatchPattern("(زائد|بلوس|بْلوس)"), "+");
  const fnPre = new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${VAR_PATTERN})\\s+(?:دو|دي|of|أوف|ذا)\\s+(?:${VAR_PATTERN})(?![\\p{L}\\p{N}])`, "gu",
  );
  text = text.replace(fnPre, (m) => m.replace(/\s+(?:دو|دي|of|أوف|ذا)\s+/, "(") + ")");
  const plusPat = new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${NUMBER_WORD_PATTERN})\\s+مع\\s+(?:${NUMBER_WORD_PATTERN})(?![\\p{L}\\p{N}])`, "gu",
  );
  text = text.replace(plusPat, (whole) => {
    const parts = whole.split(/\s+مع\s+/);
    return `${DIGIT_WORDS[parts[0]] ?? parts[0]} + ${DIGIT_WORDS[parts[1]] ?? parts[1]}`;
  });
  const sortedNum = Object.entries(DIGIT_WORDS).sort((a, b) => b[0].length - a[0].length);
  for (const [w, d] of sortedNum) text = text.replace(wordMatch(w), d);
  const sortedVar = Object.entries(VAR_NAMES).sort((a, b) => b[0].length - a[0].length);
  for (const [w, l] of sortedVar) text = text.replace(wordMatch(w), l);
  text = text.replace(/\b([fgh])\s+(?:دو|دي|of|أوف|ذا)\s+([xyztuvw])\b/g, (_, a, b) => `${a}(${b})`);
  text = text.replace(/\b([fghkpqrvwxyz])\s+([xyztuvw])\b/g, (_, a, b) => `${a}·${b}`);
  text = text.replace(/(\d)\s+مع\s+(\d)/g, "$1 + $2");
  text = text.replace(/\s+/g, " ").trim();
  return text;
}

const cases = [
  ["نحبك تعمل لي ديفي متاع إف دو إكس إيغال واحد مع اثنين مع ثلاثة إكس",
   "نحبك تعمل لي ديريفاتيف متاع f(x) = 1 + 2 + 3 x"],
  ["خمسة ناقص تلاتة يساوي زوج", "5 - 3 = 2"],
  ["إكس زائد 7 يساوي 12", "x + 7 = 12"],
  ["f of x ضرب x", "f(x) × x"],
  ["g دي y يساوي 2", "g(y) = 2"],
  ["الجذر التربيعي متاع 16 يساوي 4", "√ 16 = 4"],
  ["اعمل لي إنتغرال متاع f", "اعمل لي إنتجرال متاع f"],
  ["2x + 7 = 19", "2x + 7 = 19"],
  ["j'ai 5 pommes", "j'ai 5 pommes"],
];

let ok = 0, fail = 0;
for (const [input, expected] of cases) {
  const actual = cleanup(input);
  const pass = actual === expected;
  console.log(`${pass ? "OK " : "FAIL"}  "${input}"`);
  if (!pass) console.log(`      got:      "${actual}"\n      expected: "${expected}"`);
  pass ? ok++ : fail++;
}
console.log(`\n${ok}/${cases.length} passed`);
process.exit(fail === 0 ? 0 : 1);
