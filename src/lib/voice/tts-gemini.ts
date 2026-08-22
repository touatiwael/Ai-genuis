/**
 * Gemini TTS provider.
 *
 * Wraps Google's `gemini-2.5-flash-preview-tts` (or whatever GEMINI_TTS_MODEL points to).
 * Paid. Kept as a fallback if edge-tts is rate-limited or the client requires
 * a fully-licensed vendor.
 */

import { GEMINI_TTS_VOICES } from "./voices";
import {
  VoiceProviderError,
  type SynthesizeRequest,
  type SynthesizeResult,
  type TTSProvider,
} from "./types";

const TTS_MODEL = process.env.GEMINI_TTS_MODEL || "gemini-2.5-flash-preview-tts";

const LANGUAGE_INSTRUCTIONS: Record<SynthesizeRequest["lang"], string> = {
  tn: "اقرأ النص بالدارجة التونسية. الأرقام الموجودة في النص اقرأها بالعربية مش بالإنجليزية. مثلا 19 تقولها 'تسعة عشر' أو 'تسعتاش'، مش 'nineteen'. الحروف اللاتينية مثل x و y اقرأها 'إكس' و 'واو' بالعربية.",
  fr: "Lis le texte en francais naturel, avec une voix chaleureuse et claire.",
  en: "Read the text in natural English with a warm, clear voice.",
};

export class GeminiTTSProvider implements TTSProvider {
  readonly id = "gemini";

  async synthesize(request: SynthesizeRequest): Promise<SynthesizeResult> {
    const text = request.text?.trim();
    if (!text) {
      throw new VoiceProviderError("Text is required", this.id, 400);
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      throw new VoiceProviderError(
        "Missing GEMINI_API_KEY. Add it to .env and restart the server, or switch TTS_PROVIDER=edge for free TTS.",
        this.id,
        500,
      );
    }

    const instruction = LANGUAGE_INSTRUCTIONS[request.lang];
    const voiceName = GEMINI_TTS_VOICES[request.lang];

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${instruction}\n\n${text}` }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName } },
            },
          },
        }),
      },
    );

    if (!response.ok) {
      const detail = await response.text();
      console.error("Gemini TTS error:", detail);
      if (response.status === 429) {
        const retryMatch = detail.match(/retry in ([0-9.]+)s/i);
        const retrySeconds = retryMatch ? Math.ceil(Number(retryMatch[1])) : 60;
        throw new VoiceProviderError(
          `Gemini voice quota reached. Try again in about ${retrySeconds} seconds, or switch TTS_PROVIDER=edge for free TTS.`,
          this.id,
          429,
          retrySeconds,
        );
      }
      throw new VoiceProviderError(
        `Gemini TTS failed: ${detail.slice(0, 500)}`,
        this.id,
        response.status,
      );
    }

    const payload = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> } }>;
    };
    const inlineData = payload.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    if (!inlineData?.data) {
      throw new VoiceProviderError(
        "Gemini returned no audio for this language. Gemini TTS may not support this locale on this model.",
        this.id,
        502,
      );
    }

    return {
      audio: inlineData.data,
      mimeType: inlineData.mimeType || "audio/L16;rate=24000",
    };
  }
}
