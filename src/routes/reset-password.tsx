import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "./signin";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "MathGenius AI — Nouveau mot de passe" },
      { name: "description", content: "Définis un nouveau mot de passe MathGenius AI." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");

  const [busy, setBusy] = useState(false);

  const strength = useMemo(() => {
    let s = 0;
    if (pw.length >= 8) s++;
    if (pw.length >= 12) s++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
    if (/\d/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    const tones = [
      "bg-destructive",
      "bg-destructive",
      "bg-warning",
      "bg-primary",
      "bg-success",
      "bg-success",
    ];
    const labels = [
      t("auth.reset.s0"),
      t("auth.reset.s1"),
      t("auth.reset.s2"),
      t("auth.reset.s3"),
      t("auth.reset.s4"),
      t("auth.reset.s5"),
    ];
    return { score: s, label: labels[s], tone: tones[s] };
  }, [pw, t]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return toast.error(t("auth.reset.min8"));
    if (pw !== pw2) return toast.error(t("auth.reset.nomatch"));
    setBusy(true);
    try {
      const { supabase } = await import("@/integrations/supabase/client");

      const { error } = await supabase.auth.updateUser({
        password: pw,
      });

      if (error) {
        toast.error(error.message || t("auth.reset.failed"));
        return;
      }

      toast.success(t("auth.reset.done"));
      navigate({ to: "/signin" });
    } catch (err: any) {
      toast.error(err.message || t("auth.reset.failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={t("auth.reset.title")}
      subtitle={t("auth.reset.subtitle")}
      footer={
        <>
          {t("auth.reset.changed")}{" "}
          <Link to="/signin" className="font-medium text-primary hover:underline">
            {t("auth.reset.back")}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="pw">{t("auth.reset.new")}</Label>
          <Input
            id="pw"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder={t("auth.reset.new_hint")}
          />
          {pw && (
            <div className="space-y-1">
              <div className="flex h-1.5 gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex-1 rounded-full transition-colors",
                      i < strength.score ? strength.tone : "bg-muted",
                    )}
                  />
                ))}
              </div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                {t("auth.reset.strength")}:{" "}
                <span className="text-foreground">{strength.label}</span>
              </p>
            </div>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="pw2">{t("auth.reset.confirm")}</Label>
          <Input
            id="pw2"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={pw2}
            onChange={(e) => setPw2(e.target.value)}
            placeholder={t("auth.reset.confirm_hint")}
          />
        </div>
        <Button type="submit" className="w-full gap-2 shadow-glow" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          {t("auth.reset.submit")}
        </Button>
      </form>
    </AuthShell>
  );
}
