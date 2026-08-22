import { createFileRoute, Link } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { AuthShell } from "./signin";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/verify-email")({
  head: () => ({
    meta: [{ title: "MathGenius AI — Vérification" }, { name: "robots", content: "noindex" }],
  }),
  component: VerifyEmail,
});

function VerifyEmail() {
  const { t } = useI18n();

  return (
    <AuthShell
      title={t("auth.verify.title")}
      subtitle={t("auth.verify.subtitle")}
      footer={
        <Link to="/signin" className="font-medium text-primary hover:underline">
          {t("auth.verify.back")}
        </Link>
      }
    >
      <div className="flex flex-col items-center justify-center space-y-6 py-8 text-center">
        <a
          href="https://mail.google.com"
          target="_blank"
          rel="noreferrer"
          className="grid h-20 w-20 place-items-center rounded-full bg-primary/10 shadow-glow transition-all duration-300 hover:-translate-y-2 hover:scale-110 hover:bg-primary/20 hover:shadow-xl active:scale-95"
          title="Ouvrir Gmail"
        >
          <MailCheck className="h-10 w-10 text-primary animate-bounce" />
        </a>
        <p className="text-sm text-muted-foreground leading-relaxed">{t("auth.verify.message")}</p>
      </div>
    </AuthShell>
  );
}
