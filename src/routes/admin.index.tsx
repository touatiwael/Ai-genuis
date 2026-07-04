import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { DashboardStub } from "@/components/dashboard-stub";

export const Route = createFileRoute("/admin/")({
  component: AdminHome,
});

function AdminHome() {
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();
  if (loading) return null;
  if (!user) return <Navigate to="/signin" />;
  if (user.role !== "admin") return <Navigate to="/" />;
  return <DashboardStub title={`Admin: ${user.displayName}`} role="Admin" onSignOut={() => { signOut(); navigate({ to: "/" }); }} />;
}
