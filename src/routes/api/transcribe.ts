import { createFileRoute } from "@tanstack/react-router";

import { getSTTProvider, VoiceProviderError, type VoiceLang } from "@/lib/voice";

function parseLang(value: FormDataEntryValue | null): VoiceLang {
  return value === "fr" || value === "en" ? value : "tn";
}

export const Route = createFileRoute("/api/transcribe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { createSupabaseServerClient } = await import("@/integrations/supabase/server");
        const supabase = createSupabaseServerClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return new Response("Unauthorized", { status: 401 });

        const formData = await request.formData();
        const audio = formData.get("audio");
        const lang = parseLang(formData.get("lang"));

        if (!(audio instanceof File)) return new Response("Audio is required", { status: 400 });
        if (audio.size === 0) return new Response("Audio is empty", { status: 400 });
        if (audio.size > 25 * 1024 * 1024) {
          return new Response("Audio is too large (max 25 MB)", { status: 413 });
        }

        const arrayBuffer = await audio.arrayBuffer();
        const audioBytes = new Uint8Array(arrayBuffer);

        try {
          const result = await getSTTProvider().transcribe({
            audio: audioBytes,
            mimeType: audio.type || "audio/wav",
            lang,
          });
          return Response.json(result);
        } catch (err) {
          if (err instanceof VoiceProviderError) {
            console.error(`[voice] ${err.provider} STT failed:`, err.message);
            const headers: Record<string, string> = {};
            if (err.retryAfterSeconds) headers["retry-after"] = String(err.retryAfterSeconds);
            return new Response(err.message, { status: err.status, headers });
          }
          const message = err instanceof Error ? err.message : "Transcription failed";
          return new Response(message, { status: 500 });
        }
      },
    },
  },
});
