import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "./signin";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — MathGenius AI" },
      { name: "description", content: "Choose a new password for your MathGenius AI account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function scorePassword(pw: string): { score: number; label: string; tone: string } {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const map = [
    { label: "Too short", tone: "bg-destructive" },
    { label: "Weak", tone: "bg-destructive" },
    { label: "Fair", tone: "bg-warning" },
    { label: "Good", tone: "bg-primary" },
    { label: "Strong", tone: "bg-success" },
    { label: "Excellent", tone: "bg-success" },
  ];
  return { score: s, ...map[s] };
}

function ResetPassword() {
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const strength = useMemo(() => scorePassword(pw), [pw]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return toast.error("Use at least 8 characters");
    if (pw !== pw2) return toast.error("Passwords don't match");
    setBusy(true);
    await new Promise((r) => setTimeout(r, 700));
    setBusy(false);
    toast.success("Password updated. Please sign in.");
    navigate({ to: "/signin" });
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose something strong you'll remember."
      footer={
        <>
          Changed your mind?{" "}
          <Link to="/signin" className="font-medium text-primary hover:underline">
            Back to sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5">
        <div className="flex items-center gap-3 rounded-lg border border-success/30 bg-success/10 p-3 text-xs text-success">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>Reset link verified. You can safely set a new password.</span>
        </div>
        <div className="space-y-2">
          <Label htmlFor="pw">New password</Label>
          <Input
            id="pw"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="At least 8 characters"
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
                Strength: <span className="text-foreground">{strength.label}</span>
              </p>
            </div>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="pw2">Confirm password</Label>
          <Input
            id="pw2"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={pw2}
            onChange={(e) => setPw2(e.target.value)}
            placeholder="Re-enter password"
          />
        </div>
        <Button type="submit" className="w-full gap-2 shadow-glow" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
          Update password
        </Button>
      </form>
    </AuthShell>
  );
}
