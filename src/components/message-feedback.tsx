import { useState } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSubmitFeedback, type FeedbackRating } from "@/lib/feedback";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

interface MessageFeedbackProps {
  messageId: string;
  className?: string;
}

export function MessageFeedbackButtons({ messageId, className }: MessageFeedbackProps) {
  const { t } = useI18n();
  const submitFeedback = useSubmitFeedback();
  const [selected, setSelected] = useState<FeedbackRating | null>(null);
  const [showComment, setShowComment] = useState(false);
  const [comment, setComment] = useState("");

  const handleRate = (rating: FeedbackRating) => {
    setSelected(rating);
    if (rating === "thumbs_down") {
      setShowComment(true);
    } else {
      submitFeedback.mutate(
        { messageId, rating },
        { onSuccess: () => toast.success(t("tutor.feedback.thanks")) },
      );
    }
  };

  const handleSubmitComment = () => {
    if (!selected) return;
    submitFeedback.mutate(
      { messageId, rating: selected, comment: comment.trim() || undefined },
      {
        onSuccess: () => {
          toast.success(t("tutor.feedback.thanks"));
          setShowComment(false);
        },
      },
    );
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "h-7 w-7 p-0 transition-colors",
            selected === "thumbs_up" && "bg-success/20 text-success",
          )}
          onClick={() => handleRate("thumbs_up")}
          disabled={submitFeedback.isPending}
          aria-label={t("tutor.feedback.helpful")}
        >
          <ThumbsUp className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "h-7 w-7 p-0 transition-colors",
            selected === "thumbs_down" && "bg-destructive/20 text-destructive",
          )}
          onClick={() => handleRate("thumbs_down")}
          disabled={submitFeedback.isPending}
          aria-label={t("tutor.feedback.not_helpful")}
        >
          <ThumbsDown className="h-3.5 w-3.5" />
        </Button>
      </div>

      {showComment && (
        <div className="space-y-2">
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t("tutor.feedback.comment_placeholder")}
            className="min-h-[60px] text-xs"
            rows={2}
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-7 text-xs"
              onClick={() => setShowComment(false)}
            >
              {t("tutor.feedback.skip")}
            </Button>
            <Button
              size="sm"
              className="h-7 text-xs"
              onClick={handleSubmitComment}
              disabled={submitFeedback.isPending}
            >
              {t("tutor.feedback.send")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
