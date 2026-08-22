// Function middleware that makes the Supabase service_role client available on
// every server function's context. Auth-gated alternatives (requireRole)
// layer on top of this; this middleware only attaches the client.
import { createMiddleware } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const attachSupabaseAuth = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    return await next({
      context: {
        supabase: supabaseAdmin,
      },
    });
  },
);
