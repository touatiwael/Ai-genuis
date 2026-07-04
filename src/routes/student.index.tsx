import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { LogOut, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/student/")({
  component: StudentHome,
});

function StudentHome() {
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) return null;
  if (!user) return <Navigate to="/signin" />;
  if (user.role !== "student") return <Navigate to="/" />;

  return <DashboardStub title={`Hi ${user.displayName}`} role="Student" onSignOut={() => { signOut(); navigate({ to: "/" }); }} />;
}

export function DashboardStub({ title, role, onSignOut }: { title: string; role: string; onSignOut: () => void }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border/50 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary shadow-glow">
              <span className="font-display text-sm font-bold">∑</span>
            </div>
            <span className="font-display text-lg font-semibold tracking-tight">MathGenius AI</span>
          </Link>
          <Button variant="ghost" size="sm" className="gap-2" onClick={onSignOut}>
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-16">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">{role} dashboard</p>
          <h1 className="mt-3 font-display text-4xl font-bold md:text-5xl">{title} 👋</h1>
          <p className="mt-4 max-w-xl text-muted-foreground">
            Your dashboard is coming online. Auth is wired end-to-end — the full {role.toLowerCase()} experience lands in the next build.
          </p>
        </motion.div>

        <Card className="mt-10 border-primary/30 bg-surface/60 shadow-glow">
          <CardContent className="flex items-center gap-4 p-6">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/30">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display font-semibold">Foundation shipped</p>
              <p className="text-sm text-muted-foreground">Design system, landing page, sign-up / sign-in with role routing.</p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
