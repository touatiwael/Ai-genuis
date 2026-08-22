/**
 * edge-tts provider.
 *
 * Free, no API key, uses Microsoft Edge's public speech endpoint
 * (the same one the Edge browser uses for "Read Aloud").
 *
 * Library: @echristian/edge-tts (MIT, safe for commercial use).
 *
 * Notes:
 *   - Voices are neural, high quality, and include Arabic (Egyptian / Saudi / UAE).
 *   - The service is officially intended for the Edge browser. Using it from a
 *     third-party server is in a legal gray area but has been stable for years
 *     and is widely used. If your client requires strict compliance, switch
 *     to the MiniMax provider (set TTS_PROVIDER=minimax).
 *   - Returns MP3 directly, so we encode to base64 and report audio/mpeg.
 */

import { synthesize } from "@echristian/edge-tts";

import { EDGE_TTS_VOICES } from "./voices";
import {
  VoiceProviderError,
  type SynthesizeRequest,
  type SynthesizeResult,
  type TTSProvider,
} from "./types";

const MAX_TEXT_LENGTH = 5000;

export class EdgeTTSProvider implements TTSProvider {
  readonly id = "edge";

  async synthesize(request: SynthesizeRequest): Promise<SynthesizeResult> {
    const text = request.text?.trim();
    if (!text) {
      throw new VoiceProviderError("Text is required", this.id, 400);
    }
    if (text.length > MAX_TEXT_LENGTH) {
      throw new VoiceProviderError(
        `Text too long (${text.length} chars, max ${MAX_TEXT_LENGTH})`,
        this.id,
        400,
      );
    }

    const voice = EDGE_TTS_VOICES[request.lang];

    try {
      const result = await synthesize({ text, voice, outputFormat: "audio-24khz-48kbitrate-mono-mp3" });
      const audioBuffer = await result.audio.arrayBuffer();
      return {
        audio: bufferToBase64(audioBuffer),
        mimeType: "audio/mpeg",
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "edge-tts request failed";
      throw new VoiceProviderError(
        `edge-tts failed: ${message}. If this keeps happening, switch TTS_PROVIDER=gemini or TTS_PROVIDER=minimax.`,
        this.id,
        502,
      );
    }
  }
}

function bufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  // Chunk to avoid call-stack limits on long MP3s.
  const CHUNK = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  if (typeof btoa === "function") return btoa(binary);
  return Buffer.from(binary, "binary").toString("base64");
}
