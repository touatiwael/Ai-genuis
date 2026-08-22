import { createFileRoute } from "@tanstack/react-router";

import { getTTSProvider, VoiceProviderError, type VoiceLang } from "@/lib/voice";

type VoiceBody = {
  text?: unknown;
  lang?: unknown;
};

function parseLang(value: unknown): VoiceLang {
  return value === "fr" || value === "en" ? value : "tn";
}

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

        const body = (await request.json().catch(() => ({}))) as VoiceBody;
        const text = typeof body.text === "string" ? body.text.trim() : "";
        const lang = parseLang(body.lang);

        if (!text) return new Response("Text is required", { status: 400 });

        try {
          const result = await getTTSProvider().synthesize({ text, lang });
          return Response.json(result);
        } catch (err) {
          if (err instanceof VoiceProviderError) {
            console.error(`[voice] ${err.provider} TTS failed:`, err.message);
            const headers: Record<string, string> = {};
            if (err.retryAfterSeconds) headers["retry-after"] = String(err.retryAfterSeconds);
            return new Response(err.message, { status: err.status, headers });
          }
          const message = err instanceof Error ? err.message : "Voice generation failed";
          return new Response(message, { status: 500 });
        }
      },
    },
  },
});
