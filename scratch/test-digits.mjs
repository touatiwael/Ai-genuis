// Standalone test of the digit-to-Derja conversion logic. Run: node scratch/test-digits.mjs

const DIGITS = ["صفر", "واحد", "زوج", "تلاتة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"];
const TEENS = ["حداش", "تناش", "تلتاش", "اربتاش", "خمتش", "ساتاش", "سبعتاش", "تمنتاش", "تسعتاش"];
const TENS = ["", "عشرة", "عشرين", "تلاتين", "أربعين", "خميسين", "ستين", "سبعين", "تمانين", "تسعين"];

function hundredWordFor(h) {
  return [, "مية", "ميتين", "تلتمية", "أربعمية", "خمسمية", "ستمية", "سبعمية", "تمنمية", "تسعمية"][h] ?? "";
}

function intToDerja(n) {
  if (!Number.isFinite(n) || n < 0) return DIGITS[0];
  if (n === 0) return DIGITS[0];
  if (n < 10) return DIGITS[n];
  if (n === 10) return "عشرة";
  if (n < 20) return TEENS[n - 11];
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return ones === 0 ? TENS[tens] : `${DIGITS[ones]} و ${TENS[tens]}`;
  }
  if (n < 1000) {
    const hundreds = Math.floor(n / 100);
    const rest = n % 100;
    const hw = hundredWordFor(hundreds);
    return rest === 0 ? hw : `${hw} و ${intToDerja(rest)}`;
  }
  if (n < 10000) {
    const thousands = Math.floor(n / 1000);
    const rest = n % 1000;
    const tw = thousands === 1 ? "ألف" : thousands === 2 ? "ألفين" : `${intToDerja(thousands)} ألف`;
    return rest === 0 ? tw : `${tw} و ${intToDerja(rest)}`;
  }
  return n.toString().split("").map((d) => DIGITS[+d]).join(" ");
}

function digitsToDerjaWords(input) {
  return input.replace(/-?\d+(\.\d+)?/g, (match) => {
    const negative = match.startsWith("-");
    const [intPart, decPart] = (negative ? match.slice(1) : match).split(".");
    const spoken = intPart.length <= 4
      ? intToDerja(parseInt(intPart, 10))
      : intPart.split("").map((d) => DIGITS[+d]).join(" ");
    const withDecimal = decPart
      ? spoken + " فاصلة" + decPart.split("").map((d) => " " + (DIGITS[+d] ?? "")).join("")
      : spoken;
    return negative ? "ناقص " + withDecimal : withDecimal;
  });
}

// Tests for the digit-to-Derja function. The text normalization (e.g. +
// -> "زائد") happens elsewhere in toSpeechText, so these cases only
// exercise the digit logic.
const cases = [
  ["0", "صفر"],
  ["1", "واحد"],
  ["2x", "زوجx"],
  ["7", "سبعة"],
  ["10", "عشرة"],
  ["11", "حداش"],
  ["15", "خمتش"],
  ["19", "تسعتاش"],
  ["20", "عشرين"],
  ["25", "خمسة و عشرين"],
  ["30", "تلاتين"],
  ["99", "تسعة و تسعين"],
  ["100", "مية"],
  ["200", "ميتين"],
  ["400", "أربعمية"],
  ["425", "أربعمية و خمسة و عشرين"],
  ["999", "تسعمية و تسعة و تسعين"],
  ["1000", "ألف"],
  ["2000", "ألفين"],
  ["2024", "ألفين و أربعة و عشرين"],
  ["3.14", "تلاتة فاصلة واحد أربعة"],
  ["-7", "ناقص سبعة"],
  ["12.5", "تناش فاصلة خمسة"],
  // Post-normalization samples that would arrive from the rest of toSpeechText
  ["2x زائد 7 يساوي تسعتاش", "زوجx زائد سبعة يساوي تسعتاش"],
  ["100 مقسوم على 4 يساوي 25", "مية مقسوم على أربعة يساوي خمسة و عشرين"],
];

let ok = 0, fail = 0;
for (const [input, expected] of cases) {
  const actual = digitsToDerjaWords(input);
  const pass = actual === expected;
  console.log(`${pass ? "OK " : "FAIL"}  "${input}"`);
  if (!pass) console.log(`      got:      "${actual}"\n      expected: "${expected}"`);
  pass ? ok++ : fail++;
}
console.log(`\n${ok}/${cases.length} passed`);
process.exit(fail === 0 ? 0 : 1);
