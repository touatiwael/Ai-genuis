/**
 * Voice provider abstraction.
 *
 * The product currently ships with two capabilities:
 *   - TTS (text -> spoken audio)
 *   - STT (spoken audio -> text)
 *
 * Both are routed through a provider interface so the same frontend
 * works against multiple backends. Swap a single env var to switch
 * providers; no UI changes required.
 *
 * Default providers are 100% free (edge-tts + HF FarukSTT) so the
 * project can ship before the client funds a paid tier. When the
 * client is ready, set TTS_PROVIDER=minimax and STT_PROVIDER=...
 * and the routes automatically pick up the paid backend.
 */

export type VoiceLang = "tn" | "fr" | "en";

export interface SynthesizeRequest {
  text: string;
  lang: VoiceLang;
}

export interface SynthesizeResult {
  /** Base64-encoded audio bytes. Frontend decodes with atob() and wraps in a Blob. */
  audio: string;
  /** MIME type, e.g. "audio/mpeg" (MP3) or "audio/wav" (WAV) or "audio/L16;rate=24000" (raw PCM). */
  mimeType: string;
}

export interface TranscribeRequest {
  /** Raw audio bytes. WAV is the preferred format across all providers. */
  audio: Uint8Array;
  /** Original audio MIME type, e.g. "audio/wav" or "audio/webm". */
  mimeType: string;
  lang: VoiceLang;
}

export interface TranscribeResult {
  text: string;
  /** Detected/used language, returned for observability. */
  language?: string;
}

export interface TTSProvider {
  readonly id: string;
  synthesize(request: SynthesizeRequest): Promise<SynthesizeResult>;
}

export interface STTProvider {
  readonly id: string;
  transcribe(request: TranscribeRequest): Promise<TranscribeResult>;
}

/** Common error shape so the routes can surface useful messages to the UI. */
export class VoiceProviderError extends Error {
  constructor(
    message: string,
    public readonly provider: string,
    public readonly status: number = 502,
    public readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "VoiceProviderError";
  }
}
