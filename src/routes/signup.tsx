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

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create your account — MathGenius AI" },
      { name: "description", content: "Sign up as a student or teacher on MathGenius AI." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SignUp,
});

type PickableRole = Exclude<Role, "admin">;

const roles: {
  id: PickableRole;
  title: string;
  blurb: string;
  icon: typeof GraduationCap;
}[] = [
  {
    id: "student",
    title: "Student",
    blurb: "Practice adaptive questions, earn XP, and chat with the AI tutor.",
    icon: GraduationCap,
  },
  {
    id: "teacher",
    title: "Teacher",
    blurb: "Create classes, assign lessons, and track mastery across students.",
    icon: Users,
  },
];

function SignUp() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<PickableRole | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !role) return;
    setBusy(true);
    try {
      const u = await signUp(email, password, name, role);
      toast.success(`Welcome, ${u.displayName}`);
      navigate({ to: dashboardPathForRole(u.role) });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setBusy(false);
    }
  };

  if (!role) {
    return (
      <AuthShell
        title="Join MathGenius AI"
        subtitle="Pick the experience that fits you."
        footer={
          <>
            Already have an account?{" "}
            <Link to="/signin" className="font-medium text-primary hover:underline">
              Sign in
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
                "group relative flex flex-col items-start gap-4 rounded-2xl border border-border/70 bg-surface/60 p-6 text-left transition",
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
                Continue <ArrowRight className="h-3.5 w-3.5" />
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
      title={role === "teacher" ? "Create your teacher account" : "Create your student account"}
      subtitle="Just a few details to get you set up."
      footer={
        <>
          Already have one?{" "}
          <Link to="/signin" className="font-medium text-primary hover:underline">
            Sign in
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
          {role === "teacher" ? "Teacher" : "Student"} — change
        </span>
      </button>

      <div className="mb-5">
        <SocialAuth label="or sign up with email" />
      </div>
      <form onSubmit={submit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="name">Display name</Label>
          <Input
            id="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={role === "teacher" ? "Ms. Ada Lovelace" : "Priya S."}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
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
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
          />
        </div>
        <Button type="submit" className="w-full gap-2 shadow-glow" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
