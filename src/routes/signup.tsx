import { createFileRoute, Link, useNavigate, redirect } from "@tanstack/react-router";
import { checkAuthStatusFn } from "@/lib/auth-guard";
import { dashboardPathForRole, type Role } from "@/lib/auth";
import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

import { AuthShell } from "./signin";
import { SocialAuth } from "@/components/social-auth";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "MathGenius AI — Créer un compte" },
      { name: "description", content: "Crée ton compte élève sur MathGenius AI." },
      { name: "robots", content: "noindex" },
    ],
  }),
  beforeLoad: async () => {
    const status = await checkAuthStatusFn();
    if (status.isAuthenticated && !status.isBlocked) {
      throw redirect({ to: dashboardPathForRole((status.role as Role) || "student") });
    }
  },
  component: SignUp,
});

function SignUp() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;
    setBusy(true);
    try {
      const { supabase } = await import("@/integrations/supabase/client");

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            first_name: name,
          },
        },
      });

      if (error) {
        toast.error(error.message || t("auth.signup.failed"));
        return;
      }

      // Supabase returns a user but with empty identities if the email is already registered
      if (data?.user?.identities && data.user.identities.length === 0) {
        toast.error(t("auth.signup.failed") + " - Email already in use");
        return;
      }

      if (data?.session) {
        // Automatically signed in (if email confirmation is disabled)
        navigate({ to: "/" });
      } else {
        // Need to verify email
        navigate({ to: "/verify-email" });
      }
    } catch (err: any) {
      toast.error(err.message || t("auth.signup.failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={t("auth.signup.title.student") || t("auth.signup.title")}
      subtitle={t("auth.signup.subtitle2")}
      footer={
        <>
          {t("auth.signup.have")}{" "}
          <Link to="/signin" className="font-medium text-primary hover:underline">
            {t("auth.signup.signin")}
          </Link>
        </>
      }
    >
      <div className="mb-5">
        <SocialAuth label={t("auth.signup.or")} />
      </div>
      <form onSubmit={submit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="name">{t("auth.signup.name")}</Label>
          <Input
            id="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("auth.signup.name.student")}
          />
        </div>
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
        <div className="space-y-2">
          <Label htmlFor="password">{t("auth.password")}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("auth.signup.pw_hint")}
          />
        </div>

        <Button type="submit" className="w-full gap-2 shadow-glow" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          {t("auth.signup.submit")}
        </Button>
      </form>
    </AuthShell>
  );
}
