import { createFileRoute } from "@tanstack/react-router";

const TTS_MODEL = process.env.GEMINI_TTS_MODEL || "gemini-2.5-flash-preview-tts";

type VoiceBody = {
  text?: unknown;
  lang?: unknown;
};

export const Route = createFileRoute("/api/voice")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { createSupabaseServerClient } = await import("@/integrations/supabase/server");
        const supabase = createSupabaseServerClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return new Response("Unauthorized", { status: 401 });

        const body = (await request.json()) as VoiceBody;
        const text = typeof body.text === "string" ? body.text.trim() : "";
        const lang = body.lang === "fr" || body.lang === "en" ? body.lang : "tn";
        const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

        if (!text) return new Response("Text is required", { status: 400 });
        if (!apiKey) {
          return new Response("Missing GEMINI_API_KEY. Add it to .env and restart the server.", {
            status: 500,
          });
        }

        const languageInstruction =
          lang === "fr"
            ? "Lis le texte en francais naturel, avec une voix chaleureuse et claire."
            : lang === "en"
              ? "Read the text in natural English with a warm, clear voice."
              : "اقرأ النص باللغة العربية بصوت طبيعي وواضح. لا تستخدم الفرنسية أو الإنجليزية.";

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `${languageInstruction}\n\n${text}` }] }],
              generationConfig: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: lang === "en" ? "Kore" : "Aoede" },
                  },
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
            return new Response(
              `Gemini voice quota reached. Try again in about ${retrySeconds} seconds, or enable billing for more TTS requests.`,
              { status: 429 },
            );
          }
          return new Response(`Gemini voice generation failed: ${detail.slice(0, 500)}`, {
            status: response.status,
          });
        }

        const payload = (await response.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }> } }>;
        };
        const inlineData = payload.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (!inlineData?.data) {
          return new Response(
            "Gemini returned no audio for this language. Gemini TTS may not support Arabic on this model.",
            { status: 502 },
          );
        }

        return Response.json({
          audio: inlineData.data,
          mimeType: inlineData.mimeType || "audio/L16;rate=24000",
        });
      },
    },
  },
});
