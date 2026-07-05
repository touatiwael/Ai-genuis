import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { dashboardPathForRole, useAuth } from "@/lib/auth";
import { isEmailBlocked } from "@/lib/admin-store";
import { SocialAuth } from "@/components/social-auth";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/signin")({
  head: () => ({
    meta: [
      { title: "MathGenius AI — Connexion" },
      { name: "description", content: "Connecte-toi à ton espace MathGenius AI." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SignIn,
});

function SignIn() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    if (isEmailBlocked(email)) {
      navigate({ to: "/blocked", search: { email } });
      return;
    }
    setBusy(true);
    try {
      const u = await signIn(email, password);
      toast.success(t("auth.welcome_back", { name: u.displayName }));
      navigate({ to: dashboardPathForRole(u.role) });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("auth.signin.failed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={t("auth.signin.title")}
      subtitle={t("auth.signin.subtitle")}
      footer={
        <>
          {t("auth.signin.new")}{" "}
          <Link to="/signup" className="font-medium text-primary hover:underline">
            {t("auth.signin.create")}
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        <SocialAuth label={t("auth.signin.or")} />
        <form onSubmit={submit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">{t("auth.email")}</Label>
            <Input
              id="email"
              type="text"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@school.edu"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">{t("auth.password")}</Label>
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-primary hover:underline"
              >
                {t("auth.forgot")}
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <Button type="submit" className="w-full gap-2 shadow-glow" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
            {t("auth.signin.submit")}
          </Button>
        </form>
      </div>
    </AuthShell>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid-faint opacity-40" />
      <div className="pointer-events-none absolute -start-32 top-1/4 h-96 w-96 rounded-full bg-primary/30 blur-3xl" />
      <div className="pointer-events-none absolute -end-24 bottom-0 h-80 w-80 rounded-full bg-gold/10 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12">
        <Link to="/" className="mb-10 flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary shadow-glow">
            <span className="font-display text-sm font-bold">∑</span>
          </div>
          <span className="font-display text-lg font-semibold tracking-tight">MathGenius AI</span>
        </Link>

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Card className="border-border/60 bg-surface/70 backdrop-blur-xl">
            <CardContent className="p-8">
              <h1 className="font-display text-2xl font-bold">{title}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
              <div className="mt-8">{children}</div>
            </CardContent>
          </Card>
        </motion.div>

        <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
      </div>
    </div>
  );
}
