import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { DashboardStub } from "@/components/dashboard-stub";

export const Route = createFileRoute("/teacher/")({
  component: TeacherHome,
});

function TeacherHome() {
  const { user, signOut, loading } = useAuth();
  const navigate = useNavigate();
  if (loading) return null;
  if (!user) return <Navigate to="/signin" />;
  if (user.role !== "teacher") return <Navigate to="/" />;
  return <DashboardStub title={`Welcome, ${user.displayName}`} role="Teacher" onSignOut={() => { signOut(); navigate({ to: "/" }); }} />;
}
