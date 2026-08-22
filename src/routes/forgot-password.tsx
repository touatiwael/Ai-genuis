import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { checkAuthStatusFn } from "@/lib/auth-guard";
import { dashboardPathForRole, type Role } from "@/lib/auth";
import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "./signin";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "MathGenius AI — Mot de passe oublié" },
      { name: "description", content: "Réinitialise ton mot de passe MathGenius AI." },
      { name: "robots", content: "noindex" },
    ],
  }),
  beforeLoad: async () => {
    const status = await checkAuthStatusFn();
    if (status.isAuthenticated && !status.isBlocked) {
      throw redirect({ to: dashboardPathForRole((status.role as Role) || "student") });
    }
  },
  component: ForgotPassword,
});

function ForgotPassword() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setBusy(true);
    try {
      const { supabase } = await import("@/integrations/supabase/client");

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        toast.error(error.message || t("auth.forgot.failed"));
        return;
      }

      setSent(true);
      toast.success(t("auth.forgot.sent"));
    } catch (err: any) {
      toast.error(err.message || t("auth.forgot.failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={t("auth.forgot.title")}
      subtitle={t("auth.forgot.subtitle")}
      footer={
        <>
          {t("auth.forgot.remember")}{" "}
          <Link to="/signin" className="font-medium text-primary hover:underline">
            {t("auth.forgot.back")}
          </Link>
        </>
      }
    >
      {sent ? (
        <div className="space-y-5 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-primary/15 text-primary ring-1 ring-primary/30">
            <MailCheck className="h-5 w-5" />
          </div>
          <p className="text-sm text-muted-foreground">{t("auth.forgot.sentmsg", { email })}</p>
          <Button asChild variant="outline" className="w-full">
            <Link to="/reset-password">{t("auth.forgot.demo")}</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">{t("auth.email")}</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@school.edu"
            />
          </div>

          <Button type="submit" className="w-full gap-2 shadow-glow" disabled={busy}>
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            {t("auth.forgot.submit")}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
