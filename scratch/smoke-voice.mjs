// Quick smoke test for the free voice providers. Run with: node scripts/smoke-voice.mjs
// Requires HF_TOKEN in env for the STT test.
import "dotenv/config";
import { synthesize } from "@echristian/edge-tts";
import { writeFileSync } from "node:fs";

const TEST_TEXT = "Aslema, kifek? Ana najem nesta3mel MiniMax.";

console.log("[smoke] testing edge-tts with ar-EG-ShakirNeural...");
try {
  const result = await synthesize({
    text: TEST_TEXT,
    voice: "ar-EG-ShakirNeural",
    outputFormat: "audio-24khz-48kbitrate-mono-mp3",
  });
  const buffer = Buffer.from(await result.audio.arrayBuffer());
  writeFileSync("smoke-edge.mp3", buffer);
  console.log(`[smoke] edge-tts OK -> smoke-edge.mp3 (${buffer.length} bytes)`);
} catch (err) {
  console.error("[smoke] edge-tts FAILED:", err.message);
}

if (process.env.HF_TOKEN) {
  console.log("[smoke] testing HF FarukSTT (this needs an audio file, skipping in smoke test)...");
  console.log("[smoke] HF STT path will be tested through /api/transcribe route in dev server");
} else {
  console.log("[smoke] HF_TOKEN not set, skipping STT smoke test");
}
