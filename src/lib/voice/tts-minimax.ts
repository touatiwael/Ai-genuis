/**
 * MiniMax TTS provider (paid, ready for when the client funds the project).
 *
 * Uses the synchronous HTTP T2A endpoint:
 *   POST https://api.minimax.io/v1/t2a_v2
 *
 * To enable:
 *   1. Set env var:  TTS_PROVIDER=minimax
 *   2. Set env var:  MINIMAX_API_KEY=...  (https://platform.minimax.io/user-center/basic-information/interface-key)
 *   3. (Optional) Set env var: MINIMAX_TTS_MODEL=speech-2.8-hd
 *   4. (Optional) For authentic Tunisian Derja: voice-clone a native speaker via
 *      POST /v1/voice_clone and set MINIMAX_DERJA_VOICE_ID=<returned_voice_id>.
 *
 * For Derja quality, we also set `language_boost: "Arabic"` so the model handles
 * Latin/Arabic/French code-switching more gracefully than with no boost.
 */

import { MINIMAX_VOICES } from "./voices";
import {
  VoiceProviderError,
  type SynthesizeRequest,
  type SynthesizeResult,
  type TTSProvider,
} from "./types";

const T2A_URL = "https://api.minimax.io/v1/t2a_v2";
const TTS_MODEL = process.env.MINIMAX_TTS_MODEL || "speech-2.8-hd";
const MAX_TEXT_LENGTH = 10_000;

export class MiniMaxTTSProvider implements TTSProvider {
  readonly id = "minimax";

  async synthesize(request: SynthesizeRequest): Promise<SynthesizeResult> {
    const text = request.text?.trim();
    if (!text) {
      throw new VoiceProviderError("Text is required", this.id, 400);
    }
    if (text.length > MAX_TEXT_LENGTH) {
      throw new VoiceProviderError(
        `Text too long (${text.length} chars, max ${MAX_TEXT_LENGTH} for MiniMax T2A v2)`,
        this.id,
        400,
      );
    }

    const apiKey = process.env.MINIMAX_API_KEY;
    if (!apiKey) {
      throw new VoiceProviderError(
        "Missing MINIMAX_API_KEY. Add it to .env, or switch TTS_PROVIDER=edge for free TTS.",
        this.id,
        500,
      );
    }

    // For Tunisian Derja we prefer a cloned voice over a system voice.
    const clonedDerja = process.env.MINIMAX_DERJA_VOICE_ID;
    const voiceId =
      request.lang === "tn" && clonedDerja ? clonedDerja : MINIMAX_VOICES[request.lang];

    const response = await fetch(T2A_URL, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: TTS_MODEL,
        text,
        voice_id: voiceId,
        language_boost: "Arabic",
        audio_setting: {
          format: "mp3",
          sample_rate: 32000,
          bitrate: 128000,
        },
        stream: false,
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("MiniMax TTS error:", detail);
      if (response.status === 429) {
        throw new VoiceProviderError(
          "MiniMax TTS quota reached. Wait a moment and try again, or raise your plan limits.",
          this.id,
          429,
        );
      }
      if (response.status === 401 || response.status === 403) {
        throw new VoiceProviderError(
          "MiniMax API key is missing or invalid. Re-check MINIMAX_API_KEY.",
          this.id,
          500,
        );
      }
      throw new VoiceProviderError(
        `MiniMax TTS failed: ${detail.slice(0, 500)}`,
        this.id,
        response.status,
      );
    }

    const payload = (await response.json()) as {
      data?: { audio?: string; status?: number };
      base_resp?: { status_code?: number; status_msg?: string };
    };

    if (payload.base_resp?.status_code && payload.base_resp.status_code !== 0) {
      throw new VoiceProviderError(
        `MiniMax TTS rejected the request: ${payload.base_resp.status_msg ?? "unknown error"}`,
        this.id,
        502,
      );
    }

    const audio = payload.data?.audio;
    if (!audio) {
      throw new VoiceProviderError("MiniMax returned no audio.", this.id, 502);
    }

    // MiniMax returns base64-encoded audio by default.
    return {
      audio,
      mimeType: "audio/mpeg",
    };
  }
}
