import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowRight, GraduationCap, Loader2, Users } from "lucide-react";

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

const roles: { id: Exclude<Role, "admin">; title: string; blurb: string; icon: typeof GraduationCap }[] = [
  { id: "student", title: "Student", blurb: "Practice, earn XP, chat with the tutor.", icon: GraduationCap },
  { id: "teacher", title: "Teacher", blurb: "Assign lessons, track class mastery.", icon: Users },
];

function SignUp() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<Exclude<Role, "admin">>("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;
    setBusy(true);
    try {
      const u = await signUp(email, password, name, role);
      toast.success(`Account created — welcome, ${u.displayName}!`);
      navigate({ to: dashboardPathForRole(u.role) });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Pick your role — you can switch classrooms anytime."
      footer={
        <>
          Already have one?{" "}
          <Link to="/signin" className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <div className="mb-5">
        <SocialAuth label="or sign up with email" />
      </div>
      <form onSubmit={submit} className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          {roles.map((r) => {
            const active = r.id === role;
            return (
              <button
                type="button"
                key={r.id}
                onClick={() => setRole(r.id)}
                className={cn(
                  "group relative rounded-xl border p-4 text-left transition",
                  active
                    ? "border-primary bg-primary/10 shadow-glow"
                    : "border-border bg-surface/50 hover:border-primary/40",
                )}
              >
                <r.icon className={cn("h-5 w-5", active ? "text-primary" : "text-muted-foreground")} />
                <p className="mt-3 font-display text-sm font-semibold">{r.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{r.blurb}</p>
              </button>
            );
          })}
        </div>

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
