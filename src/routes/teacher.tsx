import { createFileRoute, Navigate, Outlet, useNavigate } from "@tanstack/react-router";
import { LogOut, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TeacherSidebar } from "@/components/teacher-sidebar";
import { PrefsToggle } from "@/components/prefs-toggle";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/teacher")({
  component: TeacherLayout,
});

function TeacherLayout() {
  const { user, loading, signOut } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  if (loading) return null;
  if (!user) return <Navigate to="/" />;
  if (user.role !== "teacher") return <Navigate to="/" />;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <TeacherSidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl">
            <SidebarTrigger />
            <div className="ml-auto flex items-center gap-2">
              <Button
                size="sm"
                className="hidden gap-1.5 sm:inline-flex"
                onClick={() => toast.success(t("teacher.assignments.new.toast"))}
              >
                <Plus className="h-4 w-4" />
                <span>{t("teacher.header.new_assignment")}</span>
              </Button>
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
                <span className="hidden sm:inline">{t("teacher.header.signout")}</span>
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
