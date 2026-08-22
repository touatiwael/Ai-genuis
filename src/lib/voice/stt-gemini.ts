/**
 * Gemini STT provider (paid, fallback).
 *
 * Wraps Google's `gemini-3.6-flash` (or whatever GEMINI_STT_MODEL points to).
 * Paid. Kept as a fallback if the HF free tier rate-limits the demo.
 */

import {
  VoiceProviderError,
  type STTProvider,
  type TranscribeRequest,
  type TranscribeResult,
} from "./types";

const STT_MODEL = process.env.GEMINI_STT_MODEL || "gemini-3.6-flash";

const LANGUAGE_INSTRUCTIONS: Record<TranscribeRequest["lang"], string> = {
  tn: "اسمع التسجيل و transcris كلام التلميذ بالدارجة التونسية كيف ما قالو. الرموز الرياضية اكتبها بشكلها الرمزي مش بالكلام: يساوي تبقى '='، جمع تبقى '+'، ناقص تبقى '-'، ضرب تبقى '×' أو '*'، مقسوم على تبقى '/'. أسماء المتغيرات بالحروف اللاتينية (f, x, y, ...) اكتبها بالحروف اللاتينية مش بأسمائها العربية (مثلا 'f' مش 'إف'). الأرقام اكتبها كأرقام مش كلمات (مثلا 5 مش 'خمسة'). رجّع كان النص المسموع، بلا تفسير وبلا تعليق.",
  fr: "Transcris exactement ce que la personne dit en francais. Retourne uniquement le texte transcrit, sans commentaire.",
  en: "Transcribe exactly what the person says in English. Return only the transcript, with no commentary.",
};

export class GeminiSTTProvider implements STTProvider {
  readonly id = "gemini";

  async transcribe(request: TranscribeRequest): Promise<TranscribeResult> {
    if (request.audio.byteLength === 0) {
      throw new VoiceProviderError("Audio is required", this.id, 400);
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      throw new VoiceProviderError(
        "Missing GEMINI_API_KEY. Add it to .env, or switch STT_PROVIDER=huggingface for free STT.",
        this.id,
        500,
      );
    }

    const bytes = Buffer.from(request.audio).toString("base64");
    const instruction = LANGUAGE_INSTRUCTIONS[request.lang];
    const mimeType = request.mimeType || "audio/webm";

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${STT_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { inlineData: { mimeType, data: bytes } },
                { text: instruction },
              ],
            },
          ],
          generationConfig: { temperature: 0 },
        }),
      },
    );

    if (!response.ok) {
      const detail = await response.text();
      console.error("Gemini transcription error:", detail);
      throw new VoiceProviderError(
        `Gemini transcription failed: ${detail.slice(0, 500)}`,
        this.id,
        response.status,
      );
    }

    const payload = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const transcript = payload.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();
    if (!transcript) {
      throw new VoiceProviderError("Gemini returned no transcript", this.id, 502);
    }

    return { text: transcript };
  }
}
