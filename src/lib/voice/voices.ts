/**
 * Voice/locale mapping per provider.
 *
 * Derja is not a separately-listed language in any of the providers we use.
 * For "tn" we pick the closest free Arabic voice (Egyptian is closer to Maghrebi
 * than Gulf Arabic) and trust the model's own diacritic/orthography handling.
 *
 * When the client funds MiniMax, swap "tn" to a cloned Derja voice_id in
 * tts-minimax.ts for an authentic Tunisian accent.
 */

import type { VoiceLang } from "./types";

/** edge-tts uses the Microsoft Azure Speech neural voices. All free, no key. */
export const EDGE_TTS_VOICES: Record<VoiceLang, string> = {
  // Egyptian Arabic reads Maghrebi text acceptably; better than Gulf Arabic for Derja.
  tn: "ar-EG-ShakirNeural",
  fr: "fr-FR-DeniseNeural",
  en: "en-US-JennyNeural",
};

/** MiniMax system voices for the three supported languages. */
export const MINIMAX_VOICES: Record<VoiceLang, string> = {
  tn: "Arabic_CalmWoman",
  fr: "French_GentleLady",
  en: "English_GraceLady",
};

/** Gemini TTS voice names (prebuiltVoiceConfig.voiceName). */
export const GEMINI_TTS_VOICES: Record<VoiceLang, string> = {
  tn: "Aoede",
  fr: "Aoede",
  en: "Kore",
};

/** Whisper/FarukSTT language codes. "tn" is treated as Arabic. */
export const STT_LANG_CODES: Record<VoiceLang, string> = {
  tn: "ar",
  fr: "fr",
  en: "en",
};
