import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/auth-callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const code = url.searchParams.get("code");
        const next = url.searchParams.get("next") ?? "/student";

        if (code) {
          const { createSupabaseServerClient } = await import("@/integrations/supabase/server");
          const supabase = createSupabaseServerClient();
          const { error } = await supabase.auth.exchangeCodeForSession(code);

          if (!error) {
            return new Response(null, {
              status: 302,
              headers: { Location: next },
            });
          }
        }

        return new Response(null, {
          status: 302,
          headers: { Location: "/?error=auth" },
        });
      },
    },
  },
});
