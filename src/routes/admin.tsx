import { createFileRoute, Navigate, Outlet, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin-sidebar";
import { PrefsToggle } from "@/components/prefs-toggle";
import { AdminNotificationBell } from "@/components/admin-notifications";
import { useAuth } from "@/lib/auth";
import { createAuthGuard } from "@/lib/auth-guard";
import { RouteErrorBoundary, RouteNotFound } from "@/components/route-boundaries";

export const Route = createFileRoute("/admin")({
  beforeLoad: createAuthGuard("admin"),
  component: AdminLayout,
  errorComponent: RouteErrorBoundary,
  notFoundComponent: RouteNotFound,
});

function AdminLayout() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

  if (loading) return null;
  if (!user) return <Navigate to="/signin" />;
  if (user.role !== "admin") return <Navigate to="/" />;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AdminSidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl">
            <SidebarTrigger />
            <div className="ml-auto flex items-center gap-2">
              <div className="hidden items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1 text-xs font-medium text-success sm:flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
                Operational
              </div>
              <AdminNotificationBell />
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
