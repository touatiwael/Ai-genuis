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
    };
  }, []);

  const stop = () => {
    if (activePlayback?.setState === setState) stopActivePlayback();
    setState("idle");
  };

  const play = async () => {
    stopActivePlayback();
    setState("loading");
    try {
      const response = await fetch("/api/voice", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: toSpeechText(text, lang), lang }),
      });
      if (!response.ok) throw new Error(await response.text());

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
        setState("idle");
        toast.error("Gemini voice playback failed.");
      };
      await audio.play();
    } catch (error) {
      setState("idle");
      toast.error(error instanceof Error ? error.message : "Gemini voice generation failed.");
    }
  };

  useEffect(() => {
    if (autoPlay && state === "idle") void play();
  }, [autoPlay, text]);

  if (!text.trim()) return null;

  const togglePause = () => {
    const audio = activePlayback?.setState === setState ? activePlayback.audio : null;
    if (state === "speaking" && audio) {
      audio.pause();
      setState("paused");
    } else if (state === "paused" && audio) {
      void audio.play();
      setState("speaking");
    }
  };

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

function stopActivePlayback() {
  if (!activePlayback) return;
  activePlayback.audio.pause();
  activePlayback.audio.currentTime = 0;
  URL.revokeObjectURL(activePlayback.url);
  activePlayback.setState("idle");
  activePlayback = null;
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
  return value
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