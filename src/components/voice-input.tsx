import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Mic, MicOff } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cleanupDerjaMathTranscript } from "@/lib/voice/transcript-cleanup";
import { cn } from "@/lib/utils";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  lang?: string;
  className?: string;
  disabled?: boolean;
}

export function VoiceInput({ onTranscript, lang = "tn", className, disabled }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    setIsSupported(
      typeof navigator !== "undefined" &&
        "mediaDevices" in navigator &&
        typeof MediaRecorder !== "undefined",
    );
  }, []);

  const stopListening = useCallback(() => {
    recorderRef.current?.stop();
  }, []);

  const startListening = useCallback(async () => {
    if (!isSupported) {
      toast.error("Voice recording is not supported in this browser. Try Chrome or Edge.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm";
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        stream.getTracks().forEach((track) => track.stop());
        recorderRef.current = null;
        setIsListening(false);
        toast.error("Microphone recording failed.");
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        recorderRef.current = null;
        setIsListening(false);
        const recordedAudio = new Blob(chunksRef.current, { type: mimeType });
        if (!recordedAudio.size) {
          toast.error("No audio was recorded. Try speaking closer to the microphone.");
          return;
        }

        try {
          const audio = await convertToWav(recordedAudio);
          const formData = new FormData();
          formData.append("audio", audio, "voice.wav");
          formData.append("lang", lang);
          const response = await fetch("/api/transcribe", { method: "POST", body: formData });
          if (!response.ok) throw new Error(await response.text());
          const result = (await response.json()) as { text?: string };
          const rawText = result.text?.trim();
          if (!rawText) throw new Error("Gemini returned no transcript.");

          // For Tunisian Derja, the STT tends to verbalize math notation
          // ("إيغال" for "=", "واحد" for "1", "إف" for "f"). Convert those
          // back to symbols so the math tutor receives real math.
          const cleanedText =
            lang === "tn" ? cleanupDerjaMathTranscript(rawText) : rawText;
          if (cleanedText !== rawText) {
            console.log("[voice-input] transcript cleaned:", { raw: rawText, cleaned: cleanedText });
          }
          onTranscript(cleanedText);
        } catch (error) {
          toast.error(error instanceof Error ? error.message : "Gemini transcription failed.");
        }
      };
      recorder.start();
      setIsListening(true);
    } catch (error) {
      toast.error(
        error instanceof DOMException && error.name === "NotAllowedError"
          ? "Allow microphone access in your browser, then try again."
          : "Could not access the microphone.",
      );
    }
  }, [isSupported, lang, onTranscript]);

  useEffect(
    () => () => {
      recorderRef.current?.stop();
    },
    [],
  );

  if (!isSupported) return null;

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn(
        "relative h-9 w-9 shrink-0",
        isListening && "animate-pulse text-destructive",
        className,
      )}
      onClick={isListening ? stopListening : () => void startListening()}
      disabled={disabled}
      aria-label={isListening ? "Stop recording" : "Record voice question"}
      title={isListening ? "Stop recording" : "Record voice question"}
    >
      {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
      {isListening && <Loader2 className="absolute -right-1 -top-1 h-3 w-3 animate-spin" />}
    </Button>
  );
}

async function convertToWav(source: Blob): Promise<Blob> {
  const AudioContextClass =
    window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) throw new Error("Audio conversion is not supported in this browser.");

  const context = new AudioContextClass();
  try {
    const decoded = await context.decodeAudioData(await source.arrayBuffer());
    const channel = decoded.getChannelData(0);
    const wav = new ArrayBuffer(44 + channel.length * 2);
    const view = new DataView(wav);
    writeWavHeader(view, decoded.sampleRate, channel.length);
    for (let index = 0; index < channel.length; index += 1) {
      const sample = Math.max(-1, Math.min(1, channel[index]));
      view.setInt16(44 + index * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    }
    return new Blob([wav], { type: "audio/wav" });
  } finally {
    await context.close();
  }
}

function writeWavHeader(view: DataView, sampleRate: number, sampleCount: number) {
  const write = (offset: number, text: string) => {
    for (let index = 0; index < text.length; index += 1) view.setUint8(offset + index, text.charCodeAt(index));
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + sampleCount * 2, true);
  write(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, sampleCount * 2, true);
}
