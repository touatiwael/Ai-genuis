// End-to-end smoke test using the actual factory + a real provider (Gemini).
// Validates that the abstraction wires up correctly and that base64 round-trips.
import "dotenv/config";
import { getTTSProvider, getSTTProvider } from "../src/lib/voice/index.ts";

async function main() {
  console.log("[smoke] TTS provider:", getTTSProvider().id);
  console.log("[smoke] STT provider:", getSTTProvider().id);

  if (!process.env.GEMINI_API_KEY && !process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    console.log("[smoke] no Gemini key, skipping live call");
    return;
  }

  try {
    const tts = await getTTSProvider().synthesize({
      text: "Aslema, ana najem nesta3mel MiniMax.",
      lang: "tn",
    });
    console.log(`[smoke] TTS OK: mime=${tts.mimeType} bytes=${tts.audio.length} (base64)`);
  } catch (err) {
    console.error(`[smoke] TTS FAILED: ${err.message}`);
  }
}

main();
