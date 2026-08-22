// Direct WebSocket test to Microsoft Edge TTS, longer timeout
const { synthesize } = require("@echristian/edge-tts");
const { writeFileSync } = require("node:fs");

const TIMEOUT_MS = 120_000;

async function main() {
  console.log(`[smoke] start, timeout ${TIMEOUT_MS}ms`);
  const start = Date.now();
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`timeout after ${TIMEOUT_MS}ms`)), TIMEOUT_MS),
  );

  try {
    const result = await Promise.race([
      synthesize({
        text: "Aslema behi? Kifek el youm?",
        voice: "ar-EG-ShakirNeural",
        outputFormat: "audio-24khz-48kbitrate-mono-mp3",
      }),
      timeout,
    ]);
    console.log(`[smoke] got result in ${Date.now() - start}ms`);
    const buffer = Buffer.from(await result.audio.arrayBuffer());
    writeFileSync("smoke-edge.mp3", buffer);
    console.log(`[smoke] wrote ${buffer.length} bytes to smoke-edge.mp3`);
  } catch (err) {
    console.error(`[smoke] FAILED after ${Date.now() - start}ms:`, err.message);
    process.exit(1);
  }
}

main();
