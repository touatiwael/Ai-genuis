/**
 * MiniMax STT provider (NOT available - placeholder).
 *
 * MiniMax does NOT currently expose a public speech-to-text endpoint.
 * The only ASR they run is internal (used by voice-clone upload validation).
 *
 * This provider exists so the factory can throw a clear, helpful error if
 * STT_PROVIDER=minimax is set. When/if MiniMax publishes a public STT
 * endpoint, fill in the implementation here.
 *
 * Until then, use:
 *   - STT_PROVIDER=huggingface  (default, free, FarukSTT - best for Derja)
 *   - STT_PROVIDER=gemini       (paid, fallback)
 */

import {
  VoiceProviderError,
  type STTProvider,
  type TranscribeRequest,
  type TranscribeResult,
} from "./types";

export class MiniMaxSTTProvider implements STTProvider {
  readonly id = "minimax";

  async transcribe(_request: TranscribeRequest): Promise<TranscribeResult> {
    throw new VoiceProviderError(
      "MiniMax does not provide a public speech-to-text endpoint. " +
        "Use STT_PROVIDER=huggingface (free, FarukSTT) or STT_PROVIDER=gemini.",
      this.id,
      501,
    );
  }
}
