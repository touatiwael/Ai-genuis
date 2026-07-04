import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, GraduationCap, Loader2, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { dashboardPathForRole, useAuth, type Role } from "@/lib/auth";
import { AuthShell } from "./signin";
import { SocialAuth } from "@/components/social-auth";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "MathGenius AI — Créer un compte" },
      { name: "description", content: "Crée ton compte élève ou enseignant sur MathGenius AI." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SignUp,
});

type PickableRole = Exclude<Role, "admin">;

function SignUp() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [role, setRole] = useState<PickableRole | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const roles: { id: PickableRole; title: string; blurb: string; icon: typeof GraduationCap }[] = [
    { id: "student", title: t("auth.signup.role.student"), blurb: t("auth.signup.role.student.desc"), icon: GraduationCap },
    { id: "teacher", title: t("auth.signup.role.teacher"), blurb: t("auth.signup.role.teacher.desc"), icon: Users },
  ];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !role) return;
    setBusy(true);
    try {
      const u = await signUp(email, password, name, role);
      toast.success(t("auth.signup.welcome", { name: u.displayName }));
      navigate({ to: dashboardPathForRole(u.role) });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("auth.signup.failed"));
    } finally {
      setBusy(false);
    }
  };

  if (!role) {
    return (
      <AuthShell
        title={t("auth.signup.title")}
        subtitle={t("auth.signup.subtitle")}
        footer={
          <>
            {t("auth.signup.have")}{" "}
            <Link to="/signin" className="font-medium text-primary hover:underline">
              {t("auth.signup.signin")}
            </Link>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {roles.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRole(r.id)}
              className={cn(
                "group relative flex flex-col items-start gap-4 rounded-2xl border border-border/70 bg-surface/60 p-6 text-start transition",
                "hover:-translate-y-0.5 hover:border-primary/60 hover:bg-primary/5 hover:shadow-glow",
              )}
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20 transition group-hover:bg-primary/20">
                <r.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="font-display text-lg font-semibold">{r.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{r.blurb}</p>
              </div>
              <span className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition group-hover:opacity-100">
                {t("auth.signup.continue")} <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </AuthShell>
    );
  }

  const RoleIcon = roles.find((r) => r.id === role)!.icon;

  return (
    <AuthShell
      title={role === "teacher" ? t("auth.signup.title.teacher") : t("auth.signup.title.student")}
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
      <button
        type="button"
        onClick={() => setRole(null)}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span className="inline-flex items-center gap-1.5">
          <RoleIcon className="h-3.5 w-3.5" />
          {role === "teacher" ? t("auth.signup.role.teacher") : t("auth.signup.role.student")} — {t("auth.signup.change")}
        </span>
      </button>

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
            placeholder={role === "teacher" ? t("auth.signup.name.teacher") : t("auth.signup.name.student")}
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
