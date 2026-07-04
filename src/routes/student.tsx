import { createFileRoute, Navigate, Outlet, useNavigate } from "@tanstack/react-router";
import { Flame, LogOut, Trophy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { StudentSidebar } from "@/components/student-sidebar";
import { PrefsToggle } from "@/components/prefs-toggle";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/student")({
  component: StudentLayout,
});

function StudentLayout() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

  if (loading) return null;
  if (!user) return <Navigate to="/signin" />;
  if (user.role !== "student") return <Navigate to="/" />;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <StudentSidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl">
            <SidebarTrigger />
            <div className="ml-auto flex items-center gap-2">
              <div className="hidden items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-medium text-gold sm:flex">
                <Flame className="h-3.5 w-3.5" />
                <span>7-day streak</span>
              </div>
              <div className="hidden items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary md:flex">
                <Trophy className="h-3.5 w-3.5" />
                <span>1,600 XP</span>
              </div>
              <PrefsToggle />
              <Button
                variant="ghost"
                size="sm"
                className="gap-2"
                onClick={() => {
                  signOut();
                  navigate({ to: "/" });
                }}
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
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
