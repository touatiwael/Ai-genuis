/**
 * Hugging Face STT provider (free, default).
 *
 * Uses medyas/FarukSTT - a Whisper-Large-v3 fine-tune on Tunisian Arabic (Derja).
 * This is the best publicly-available STT for Derja at the time of writing
 * (~32% WER self-reported on a Derja test set).
 *
 * Endpoints used:
 *   POST https://api-inference.huggingface.co/models/medyas/FarukSTT
 *
 * Auth: HF_TOKEN env var (free, sign up at https://huggingface.co).
 *
 * Limits on the free tier:
 *   - ~few hundred requests per hour
 *   - models under ~10B parameters (FarukSTT qualifies)
 *   - cold start 10-30s on the first call after idle
 *   - rate limits per user, not per app
 *
 * To use:
 *   1. Create a free account on https://huggingface.co
 *   2. Settings -> Access Tokens -> Create new token (read is enough)
 *   3. Add to .env:  HF_TOKEN=hf_...
 *   4. Restart the dev server.
 */

import { STT_LANG_CODES } from "./voices";
import {
  VoiceProviderError,
  type STTProvider,
  type TranscribeRequest,
  type TranscribeResult,
} from "./types";

const FARUK_STT_MODEL = process.env.HF_STT_MODEL || "medyas/FarukSTT";
const INFERENCE_URL = `https://api-inference.huggingface.co/models/${FARUK_STT_MODEL}`;
const MAX_AUDIO_BYTES = 25 * 1024 * 1024; // 25 MB - HF hard limit per request
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1500;

export class HuggingFaceSTTProvider implements STTProvider {
  readonly id = "huggingface";

  async transcribe(request: TranscribeRequest): Promise<TranscribeResult> {
    if (request.audio.byteLength === 0) {
      throw new VoiceProviderError("Audio is required", this.id, 400);
    }
    if (request.audio.byteLength > MAX_AUDIO_BYTES) {
      throw new VoiceProviderError(
        `Audio is too large (${(request.audio.byteLength / 1024 / 1024).toFixed(1)} MB, max 25 MB)`,
        this.id,
        413,
      );
    }

    const token = process.env.HF_TOKEN;
    if (!token) {
      throw new VoiceProviderError(
        "Missing HF_TOKEN. Sign up free at huggingface.co, create a read-only token, add it to .env as HF_TOKEN, then restart the dev server. Alternatively set STT_PROVIDER=gemini to use the existing Gemini key.",
        this.id,
        500,
      );
    }

    const mimeType = normalizeMimeType(request.mimeType);
    const languageCode = STT_LANG_CODES[request.lang];

    // Build multipart/form-data. Cast to ArrayBuffer to satisfy lib.dom.d.ts
    // (Uint8Array<ArrayBufferLike> is not assignable to BlobPart in TS 5.7+).
    const audioBuffer = request.audio.buffer.slice(
      request.audio.byteOffset,
      request.audio.byteOffset + request.audio.byteLength,
    ) as ArrayBuffer;
    const formData = new FormData();
    formData.append("inputs", new Blob([audioBuffer], { type: mimeType }), "audio");

    let lastError: string | undefined;
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
      try {
        const response = await fetch(INFERENCE_URL, {
          method: "POST",
          headers: {
            authorization: `Bearer ${token}`,
            // Some HF inference endpoints honor these hints via headers.
            "x-language": languageCode,
          },
          body: formData,
        });

        if (response.ok) {
          const payload = (await response.json()) as
            | { text?: string }
            | Array<{ text?: string }>;
          const text = Array.isArray(payload) ? payload[0]?.text : payload.text;
          if (!text || !text.trim()) {
            throw new VoiceProviderError(
              "FarukSTT returned an empty transcript. Check the audio quality and that someone is actually speaking.",
              this.id,
              502,
            );
          }
          return { text: text.trim(), language: languageCode };
        }

        // Cold start: HF returns 503 with "Model is currently loading" - retry.
        if (response.status === 503) {
          const body = (await response.json().catch(() => ({}))) as {
            estimated_time?: number;
          };
          const wait = Math.min(
            Math.ceil((body.estimated_time ?? 20) * 1000),
            30_000,
          );
          if (attempt < MAX_RETRIES) {
            await sleep(wait);
            continue;
          }
          throw new VoiceProviderError(
            `FarukSTT is still loading after ${MAX_RETRIES + 1} attempts. Try again in a minute, or warm the model by calling it once before going live.`,
            this.id,
            503,
            Math.ceil(wait / 1000),
          );
        }

        if (response.status === 429) {
          const detail = await response.text();
          lastError = `rate limited: ${detail.slice(0, 200)}`;
          if (attempt < MAX_RETRIES) {
            await sleep(RETRY_DELAY_MS * (attempt + 1));
            continue;
          }
          throw new VoiceProviderError(
            `FarukSTT free-tier rate limit reached. Wait a few minutes or set STT_PROVIDER=gemini.`,
            this.id,
            429,
            60,
          );
        }

        const detail = await response.text();
        throw new VoiceProviderError(
          `FarukSTT failed: ${detail.slice(0, 500)}`,
          this.id,
          response.status,
        );
      } catch (err) {
        if (err instanceof VoiceProviderError) throw err;
        lastError = err instanceof Error ? err.message : "unknown error";
        if (attempt >= MAX_RETRIES) {
          throw new VoiceProviderError(
            `FarukSTT request failed: ${lastError}`,
            this.id,
            502,
          );
        }
        await sleep(RETRY_DELAY_MS);
      }
    }

    // Should not reach here, but keep TypeScript happy.
    throw new VoiceProviderError(
      `FarukSTT request failed: ${lastError ?? "unknown error"}`,
      this.id,
      502,
    );
  }
}

function normalizeMimeType(mime: string): string {
  const lower = mime.toLowerCase();
  if (lower.includes("wav")) return "audio/wav";
  if (lower.includes("mpeg") || lower.includes("mp3")) return "audio/mpeg";
  if (lower.includes("ogg") || lower.includes("opus")) return "audio/ogg";
  if (lower.includes("webm")) return "audio/webm";
  if (lower.includes("flac")) return "audio/flac";
  if (lower.includes("mp4") || lower.includes("m4a")) return "audio/mp4";
  return "audio/wav";
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
