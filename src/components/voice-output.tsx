import { Pause, Play, Square, Volume2 } from "lucide-react";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VoiceOutputProps {
  text: string;
  lang?: string;
  className?: string;
  autoPlay?: boolean;
}

export function VoiceOutput({ text, lang = "tn", className, autoPlay = false }: VoiceOutputProps) {
  const [state, setState] = useState<"idle" | "loading" | "speaking" | "paused">("idle");

  useEffect(() => {
    return () => {
      if (activePlayback?.setState === setState) stopActivePlayback();
      if (browserUtterance?.setState === setState) stopBrowserTts();
    };
  }, []);

  const stop = () => {
    if (activePlayback?.setState === setState) stopActivePlayback();
    if (browserUtterance?.setState === setState) stopBrowserTts();
    setState("idle");
  };

  const togglePause = () => {
    // Backend audio path
    const backend = activePlayback?.setState === setState ? activePlayback.audio : null;
    if (state === "speaking" && backend) {
      backend.pause();
      setState("paused");
      return;
    }
    if (state === "paused" && backend) {
      void backend.play();
      setState("speaking");
      return;
    }
    // Browser TTS path: pause/resume via speechSynthesis
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      if (state === "speaking") {
        window.speechSynthesis.pause();
        setState("paused");
      } else if (state === "paused") {
        window.speechSynthesis.resume();
        setState("speaking");
      }
    }
  };

  const play = async () => {
    stopActivePlayback();
    stopBrowserTts();
    setState("loading");
    const speechText = toSpeechText(text, lang);

    // Try the server TTS first (best quality). If it fails for any reason
    // (Gemini locale not supported, network, rate limit), fall back to the
    // browser's built-in speechSynthesis so the user can still hear the
    // answer. Free, no API key, supports Arabic in every modern browser.
    try {
      const response = await fetch("/api/voice", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: speechText, lang }),
      });
      if (!response.ok) {
        const errMsg = await response.text();
        throw new Error(errMsg || `Voice API ${response.status}`);
      }

      const result = (await response.json()) as { audio: string; mimeType?: string };
      const audio = new Audio(URL.createObjectURL(audioBlob(result.audio, result.mimeType)));
      const url = audio.src;
      activePlayback = { audio, url, setState };
      audio.onplay = () => setState("speaking");
      audio.onpause = () => {
        if (!audio.ended) setState("paused");
      };
      audio.onended = () => {
        URL.revokeObjectURL(url);
        if (activePlayback?.audio === audio) activePlayback = null;
        setState("idle");
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        if (activePlayback?.audio === audio) activePlayback = null;
        playBrowserTts(speechText, lang, setState);
      };
      await audio.play();
    } catch (err) {
      // Backend TTS didn't work (e.g. Gemini preview model rejecting Arabic).
      // Fall back to the browser's Web Speech API so the user still gets audio.
      console.warn("[voice-output] backend TTS failed, falling back to browser TTS:", err);
      playBrowserTts(speechText, lang, setState);
    }
  };

  useEffect(() => {
    if (autoPlay && state === "idle") void play();
  }, [autoPlay, text]);

  if (!text.trim()) return null;

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {state === "idle" ? (
        <Button type="button" variant="ghost" size="icon" onClick={() => void play()} aria-label="Read answer aloud" title="Read answer aloud">
          <Volume2 className="h-4 w-4" />
        </Button>
      ) : state === "loading" ? (
        <Button type="button" variant="ghost" size="icon" disabled aria-label="Generating voice" title="Generating voice">
          <Volume2 className="h-4 w-4 animate-pulse" />
        </Button>
      ) : (
        <>
          <Button type="button" variant="ghost" size="icon" onClick={togglePause} aria-label={state === "paused" ? "Resume speech" : "Pause speech"} title={state === "paused" ? "Resume speech" : "Pause speech"}>
            {state === "paused" ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </Button>
          <Button type="button" variant="ghost" size="icon" onClick={stop} aria-label="Stop speech" title="Stop speech">
            <Square className="h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
}

let activePlayback: {
  audio: HTMLAudioElement;
  url: string;
  setState: Dispatch<SetStateAction<"idle" | "loading" | "speaking" | "paused">>;
} | null = null;

let browserUtterance: {
  utterance: SpeechSynthesisUtterance;
  setState: Dispatch<SetStateAction<"idle" | "loading" | "speaking" | "paused">>;
} | null = null;

function stopActivePlayback() {
  if (!activePlayback) return;
  activePlayback.audio.pause();
  activePlayback.audio.currentTime = 0;
  URL.revokeObjectURL(activePlayback.url);
  activePlayback.setState("idle");
  activePlayback = null;
}

function stopBrowserTts() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  if (browserUtterance) {
    browserUtterance.setState("idle");
    browserUtterance = null;
  }
}

function playBrowserTts(
  text: string,
  lang: string,
  setState: Dispatch<SetStateAction<"idle" | "loading" | "speaking" | "paused">>,
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    toast.error("Voice unavailable: backend TTS failed and browser TTS is not supported.");
    setState("idle");
    return;
  }
  if (!text.trim()) {
    setState("idle");
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  const voice = pickBrowserVoice(lang);
  if (voice) {
    utterance.voice = voice;
  }
  // Web Speech API uses BCP-47 codes. "ar" covers MSA + Maghrebi variants on
  // every modern OS (the browser/OS picks the closest installed voice).
  utterance.lang = lang === "tn" || lang === "ar" ? "ar" : lang === "fr" ? "fr-FR" : "en-US";
  utterance.rate = 1;
  utterance.pitch = 1;

  utterance.onstart = () => setState("speaking");
  utterance.onend = () => {
    if (browserUtterance?.utterance === utterance) browserUtterance = null;
    setState("idle");
  };
  utterance.onerror = () => {
    if (browserUtterance?.utterance === utterance) browserUtterance = null;
    setState("idle");
    toast.error("Browser voice playback failed.");
  };

  browserUtterance = { utterance, setState };
  window.speechSynthesis.speak(utterance);
  setState("speaking");
}

function pickBrowserVoice(lang: string): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const langCode = lang === "tn" || lang === "ar" ? "ar" : lang === "fr" ? "fr" : "en";
  // Prefer voices whose lang starts with the requested code.
  const exact = voices.find((v) => v.lang.toLowerCase().startsWith(langCode));
  if (exact) return exact;
  // Fall back to any voice at all so the user still hears *something*.
  return voices[0] ?? null;
}

function audioBlob(base64: string, mimeType = "audio/L16;rate=24000"): Blob {
  const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  if (mimeType.toLowerCase().includes("l16") || mimeType.toLowerCase().includes("pcm")) {
    const wav = new ArrayBuffer(44 + bytes.length);
    const view = new DataView(wav);
    writeAscii(view, 0, "RIFF");
    view.setUint32(4, 36 + bytes.length, true);
    writeAscii(view, 8, "WAVEfmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, 24000, true);
    view.setUint32(28, 48000, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeAscii(view, 36, "data");
    view.setUint32(40, bytes.length, true);
    new Uint8Array(wav, 44).set(bytes);
    return new Blob([wav], { type: "audio/wav" });
  }
  return new Blob([bytes], { type: mimeType });
}

function writeAscii(view: DataView, offset: number, value: string) {
  for (let index = 0; index < value.length; index += 1) view.setUint8(offset + index, value.charCodeAt(index));
}

function toSpeechText(value: string, lang: string): string {
  const terms = speechTerms(lang);
  const normalized = value
    .replace(/^\s*\[(?:EXERCISE|EXAM)\]\s*/i, "")
    .replace(/```[\s\S]*?```/g, " code ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/\$\$([\s\S]*?)\$\$/g, (_, formula: string) => formulaToSpeech(formula, terms))
    .replace(/\$([^$]+)\$/g, (_, formula: string) => formulaToSpeech(formula, terms))
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, ` $1 ${terms.dividedBy} $2 `)
    .replace(/\\sqrt\{([^}]*)\}/g, ` ${terms.squareRoot} $1 `)
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/\\/g, " ")
    .replace(/[{}*_#`~|]/g, " ")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/\[\/?(?:EXERCISE|EXAM)\]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  // For Tunisian Derja, spell out digits in Arabic so the TTS doesn't fall back
  // to English digit pronunciation ("two x plus seven equals nineteen"). French
  // and English keep the digits because their TTS voices handle them correctly.
  if (lang === "tn") {
    return digitsToDerjaWords(normalized);
  }
  return normalized;
}

/**
 * Converts standalone numbers in Derja text to their spoken Arabic form.
 *
 * Examples:
 *   "2x + 7 = 19"        -> "زوج إكس زائد سبعة يساوي تسعتاش"
 *   "100 / 4 = 25"       -> "مية مقسوم على أربعة يساوي خمسة وعشرين"
 *   "π ≈ 3.14"           -> "π يساوي تلاتة فاصلة واحد أربعة"
 *
 * Tuned for the math tutor's typical number range (0 - 9999). For larger
 * numbers we fall back to a digit-by-digit spelling to avoid a wrong guess.
 */
function digitsToDerjaWords(input: string): string {
  return input.replace(/-?\d+(\.\d+)?/g, (match) => {
    const negative = match.startsWith("-");
    const numericText = negative ? match.slice(1) : match;
    const [intPart, decPart] = numericText.split(".");
    const intValue = Number.parseInt(intPart, 10);

    let spoken = "";
    if (intPart.length <= 4) {
      spoken = intToDerja(intValue);
    } else {
      // Long numbers (5+ digits) are rare in a math tutor. Spell digit by digit
      // so the TTS doesn't mangle them.
      spoken = intPart.split("").map((d) => DIGITS[Number.parseInt(d, 10)]).join(" ");
    }

    if (decPart && decPart.length > 0) {
      spoken += " فاصلة";
      for (const digit of decPart) {
        spoken += " " + (DIGITS[Number.parseInt(digit, 10)] ?? "");
      }
    }

    return negative ? "ناقص " + spoken : spoken;
  });
}

const DIGITS = [
  "صفر",
  "واحد",
  "زوج",
  "تلاتة",
  "أربعة",
  "خمسة",
  "ستة",
  "سبعة",
  "ثمانية",
  "تسعة",
];

const TEENS = [
  "حداش", // 11
  "تناش", // 12
  "تلتاش", // 13
  "اربتاش", // 14
  "خمتش", // 15
  "ساتاش", // 16
  "سبعتاش", // 17
  "تمنتاش", // 18
  "تسعتاش", // 19
];

const TENS = [
  "", // 0 (unused)
  "عشرة", // 10
  "عشرين", // 20
  "تلاتين", // 30
  "أربعين", // 40
  "خميسين", // 50
  "ستين", // 60
  "سبعين", // 70
  "تمانين", // 80
  "تسعين", // 90
];

function hundredWordFor(hundreds: number): string {
  switch (hundreds) {
    case 1: return "مية";
    case 2: return "ميتين";
    case 3: return "تلتمية";
    case 4: return "أربعمية";
    case 5: return "خمسمية";
    case 6: return "ستمية";
    case 7: return "سبعمية";
    case 8: return "تمنمية";
    case 9: return "تسعمية";
    default: return "";
  }
}

function intToDerja(n: number): string {
  if (!Number.isFinite(n) || n < 0) return DIGITS[0];
  if (n === 0) return DIGITS[0];
  if (n < 10) return DIGITS[n];
  if (n === 10) return "عشرة";
  if (n < 20) return TEENS[n - 11];
  if (n < 100) {
    // Arabic order: ones first, then tens. "خمسة وعشرين" not "عشرين و خمسة".
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return ones === 0 ? TENS[tens] : `${DIGITS[ones]} و ${TENS[tens]}`;
  }
  if (n < 1000) {
    const hundreds = Math.floor(n / 100);
    const rest = n % 100;
    const hundredWord = hundredWordFor(hundreds);
    return rest === 0 ? hundredWord : `${hundredWord} و ${intToDerja(rest)}`;
  }
  if (n < 10000) {
    const thousands = Math.floor(n / 1000);
    const rest = n % 1000;
    const thousandWord =
      thousands === 1 ? "ألف" : thousands === 2 ? "ألفين" : `${intToDerja(thousands)} ألف`;
    return rest === 0 ? thousandWord : `${thousandWord} و ${intToDerja(rest)}`;
  }
  // 5+ digits: spell digit-by-digit so the TTS doesn't mangle them.
  return n
    .toString()
    .split("")
    .map((d) => DIGITS[Number.parseInt(d, 10)])
    .join(" ");
}

function formulaToSpeech(formula: string, terms: SpeechTerms): string {
  return formula
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, ` $1 ${terms.dividedBy} $2 `)
    .replace(/\\sqrt\{([^}]*)\}/g, ` ${terms.squareRoot} $1 `)
    .replace(/\^\{([^}]*)\}/g, ` ${terms.power} $1 `)
    .replace(/_/g, ` ${terms.subscript} `)
    .replace(/=/g, ` ${terms.equals} `)
    .replace(/\+/g, ` ${terms.plus} `)
    .replace(/-/g, ` ${terms.minus} `)
    .replace(/\*/g, ` ${terms.times} `)
    .replace(/\//g, ` ${terms.dividedBy} `);
}

interface SpeechTerms {
  dividedBy: string;
  squareRoot: string;
  power: string;
  subscript: string;
  equals: string;
  plus: string;
  minus: string;
  times: string;
}

function speechTerms(lang: string): SpeechTerms {
  if (lang === "fr") {
    return {
      dividedBy: "divisé par",
      squareRoot: "racine carrée de",
      power: "puissance",
      subscript: "indice",
      equals: "égal",
      plus: "plus",
      minus: "moins",
      times: "fois",
    };
  }
  if (lang === "en") {
    return {
      dividedBy: "divided by",
      squareRoot: "square root of",
      power: "to the power of",
      subscript: "subscript",
      equals: "equals",
      plus: "plus",
      minus: "minus",
      times: "times",
    };
  }
  return {
    dividedBy: "مقسوم على",
    squareRoot: "الجذر التربيعي متاع",
    power: "أس",
    subscript: "رمز سفلي",
    equals: "يساوي",
    plus: "زائد",
    minus: "ناقص",
    times: "في",
  };
}