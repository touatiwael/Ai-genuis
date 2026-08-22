/**
 * Voice provider factory.
 *
 * Selects the active TTS and STT providers based on environment variables.
 * Change one env var to switch backends - no code changes.
 *
 * Provider matrix (cost + accessibility from typical networks):
 *
 *   ID          | TTS | STT | Cost    | Notes
 *   ------------|-----|-----|---------|------------------------------------------
 *   edge        | yes | no  | free    | Microsoft Edge voices, MIT lib, may be
 *               |     |     |         | blocked on some networks (e.g. North Africa)
 *   huggingface | no  | yes | free*   | Best Derja STT, but api-inference host is
 *               |     |     |         | often DNS-blocked outside US/EU
 *   gemini      | yes | yes | free**  | Google AI Studio, generous free tier, works
 *               |     |     |         | from most networks. Default fallback.
 *   minimax     | yes | no  | paid    | MiniMax T2A v2, voice-clone support, no
 *               |     |     |         | public STT. Set when client funds the project.
 *
 *   *  HF free tier: ~few hundred requests/hr, cold starts 10-30s
 *   ** Gemini free tier: 15 RPM / 1M TPM / 1500 RPD for Flash models
 *
 * Defaults are set to Gemini because it is the only provider that combines
 * (a) genuinely free, (b) reachable from typical customer networks, and
 * (c) no license complications. Override via env vars below.
 *
 * Env vars:
 *   TTS_PROVIDER  = "gemini" (default) | "edge" | "minimax"
 *   STT_PROVIDER  = "gemini" (default) | "huggingface" | "minimax"
 *
 * Required keys per provider (only what's needed):
 *   GEMINI_API_KEY            TTS_PROVIDER=gemini or STT_PROVIDER=gemini
 *   HF_TOKEN                  STT_PROVIDER=huggingface (free signup at HF)
 *   MINIMAX_API_KEY           TTS_PROVIDER=minimax
 *
 * Optional tuning:
 *   GEMINI_TTS_MODEL          default gemini-2.5-flash-preview-tts
 *   GEMINI_STT_MODEL          default gemini-3.6-flash
 *   HF_STT_MODEL              default medyas/FarukSTT
 *   MINIMAX_TTS_MODEL         default speech-2.8-hd
 *   MINIMAX_DERJA_VOICE_ID    voice-clone id for authentic Tunisian Derja
 */

import { EdgeTTSProvider } from "./tts-edge";
import { GeminiSTTProvider } from "./stt-gemini";
import { GeminiTTSProvider } from "./tts-gemini";
import { HuggingFaceSTTProvider } from "./stt-huggingface";
import { MiniMaxSTTProvider } from "./stt-minimax";
import { MiniMaxTTSProvider } from "./tts-minimax";
import type { STTProvider, TTSProvider } from "./types";

let cachedTTS: TTSProvider | null = null;
let cachedSTT: STTProvider | null = null;

export function getTTSProvider(): TTSProvider {
  if (cachedTTS) return cachedTTS;
  const id = (process.env.TTS_PROVIDER || "gemini").toLowerCase();
  cachedTTS = createTTSProvider(id);
  console.log(`[voice] TTS provider: ${cachedTTS.id}`);
  return cachedTTS;
}

export function getSTTProvider(): STTProvider {
  if (cachedSTT) return cachedSTT;
  const id = (process.env.STT_PROVIDER || "gemini").toLowerCase();
  cachedSTT = createSTTProvider(id);
  console.log(`[voice] STT provider: ${cachedSTT.id}`);
  return cachedSTT;
}

/** Test-only: clear the provider cache so a new env var takes effect. */
export function _resetProviderCache(): void {
  cachedTTS = null;
  cachedSTT = null;
}

function createTTSProvider(id: string): TTSProvider {
  switch (id) {
    case "edge":
      return new EdgeTTSProvider();
    case "gemini":
      return new GeminiTTSProvider();
    case "minimax":
      return new MiniMaxTTSProvider();
    default:
      console.warn(
        `[voice] Unknown TTS_PROVIDER="${id}". Falling back to Gemini. ` +
          `Valid options: gemini | edge | minimax.`,
      );
      return new GeminiTTSProvider();
  }
}

function createSTTProvider(id: string): STTProvider {
  switch (id) {
    case "huggingface":
    case "hf":
      return new HuggingFaceSTTProvider();
    case "gemini":
      return new GeminiSTTProvider();
    case "minimax":
      return new MiniMaxSTTProvider();
    default:
      console.warn(
        `[voice] Unknown STT_PROVIDER="${id}". Falling back to Gemini. ` +
          `Valid options: gemini | huggingface | minimax.`,
      );
      return new GeminiSTTProvider();
  }
}
