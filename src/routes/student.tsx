import { createFileRoute, Navigate, Outlet } from "@tanstack/react-router";
import { Flame, Trophy } from "lucide-react";

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { StudentSidebar } from "@/components/student-sidebar";
import { PrefsToggle } from "@/components/prefs-toggle";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useXp, readStreak } from "@/lib/student-profile";
import { createAuthGuard } from "@/lib/auth-guard";
import { RouteErrorBoundary, RouteNotFound } from "@/components/route-boundaries";

export const Route = createFileRoute("/student")({
  beforeLoad: createAuthGuard("student"),
  component: StudentLayout,
  errorComponent: RouteErrorBoundary,
  notFoundComponent: RouteNotFound,
});

function StudentLayout() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const xp = useXp();
  const streak = readStreak();

  if (loading) return null;
  if (!user) return <Navigate to="/" />;
  if (user.role !== "student") return <Navigate to="/" />;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <StudentSidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border/60 bg-background/70 px-4 backdrop-blur-xl">
            <SidebarTrigger />
            <div className="ms-auto flex items-center gap-2">
              <div className="hidden items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-medium text-gold sm:flex">
                <Flame className="h-3.5 w-3.5" />
                <span>{t("user.streak", { n: streak })}</span>
              </div>
              <div className="hidden items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary md:flex">
                <Trophy className="h-3.5 w-3.5" />
                <span>{t("user.xp", { n: xp })}</span>
              </div>
              <PrefsToggle />
            </div>
          </header>

          <main className="flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
