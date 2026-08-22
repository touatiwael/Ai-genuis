// Message feedback: 👍/👎 on assistant messages.
import { createServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createScopedDb } from "@/integrations/supabase/scoped.server";
import { queryKeys } from "@/lib/query-keys";

export type FeedbackRating = "thumbs_up" | "thumbs_down";

export interface MessageFeedback {
  id: string;
  messageId: string;
  rating: FeedbackRating;
  comment?: string;
}

// ─── Server functions ───────────────────────────────────────────────────────

const getFeedbackFn = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => data as { messageId: string })
  .handler(async ({ context, data: { messageId } }): Promise<MessageFeedback | null> => {
    const db = createScopedDb(context);
    const { data, error } = await db
      .ownedSelect("message_feedback", "id, message_id, rating, comment", "user_id")
      .eq("message_id", messageId)
      .single();

    if (error || !data) return null;
    return {
      id: data.id,
      messageId: data.message_id,
      rating: data.rating as FeedbackRating,
      comment: data.comment ?? undefined,
    };
  });

const submitFeedbackFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (data: unknown) => data as { messageId: string; rating: FeedbackRating; comment?: string },
  )
  .handler(async ({ context, data }): Promise<void> => {
    const db = createScopedDb(context);
    await db.upsertOwned(
      "message_feedback",
      {
        message_id: data.messageId,
        rating: data.rating,
        comment: data.comment ?? null,
      },
      { onConflict: "message_id,user_id" },
      "user_id",
    );
  });

// ─── React hooks ────────────────────────────────────────────────────────────

export function useFeedback(messageId: string) {
  return useQuery({
    queryKey: queryKeys.feedback.byMessage(messageId),
    queryFn: () => getFeedbackFn({ data: { messageId } }),
    staleTime: Infinity, // feedback doesn't change externally
    enabled: !!messageId,
  });
}

export function useSubmitFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { messageId: string; rating: FeedbackRating; comment?: string }) =>
      submitFeedbackFn({ data }),
    onSuccess: (_result, variables) => {
      qc.invalidateQueries({
        queryKey: queryKeys.feedback.byMessage(variables.messageId),
      });
    },
  });
}
