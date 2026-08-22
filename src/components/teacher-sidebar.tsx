import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Settings,
  UserRound,
  Users,
  Video,
  Library,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useProfile } from "@/lib/student-profile";

export function TeacherSidebar() {
  const { state } = useSidebar();
  const { t, dir } = useI18n();
  const { user, signOut } = useAuth();
  const profile = useProfile();
  const navigate = useNavigate();
  const collapsed = state === "collapsed";
  const currentPath = useRouterState({ select: (r) => r.location.pathname });
  const isActive = (path: string) =>
    path === "/teacher" ? currentPath === "/teacher" : currentPath.startsWith(path);

  const items = [
    { title: t("teacher.sidebar.overview") || "Overview", url: "/teacher", icon: LayoutDashboard },
    { title: t("teacher.sidebar.classes") || "Classes", url: "/teacher/classes", icon: Users },
    {
      title: t("teacher.sidebar.content", { defaultValue: "Content" }),
      url: "/teacher/content",
      icon: Library,
    },
    {
      title: t("teacher.sidebar.assignments") || "Assignments",
      url: "/teacher/assignments",
      icon: ClipboardList,
    },
    { title: "Review Queue", url: "/teacher/review", icon: ClipboardList },
    { title: t("teacher.sidebar.meetings") || "Meetings", url: "/teacher/meetings", icon: Video },
    {
      title: t("teacher.sidebar.analytics") || "Analytics",
      url: "/teacher/analytics",
      icon: BarChart3,
    },
  ];

  const displayName = user?.displayName ?? "Teacher";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <Sidebar collapsible="icon" side={dir === "rtl" ? "right" : "left"}>
      <SidebarHeader className="border-b border-sidebar-border/60">
        <Link
          to="/teacher"
          className={`flex items-center gap-2 py-2 ${collapsed ? "justify-center px-0" : "px-2"}`}
        >
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary shadow-glow">
            <span className="font-display text-base font-bold text-primary-foreground">∑</span>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold tracking-tight">
                MathGenius
              </p>
              <p className="truncate text-[10px] uppercase tracking-widest text-muted-foreground">
                {t("teacher.brand.role")}
              </p>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t("teacher.sidebar.group")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.url)}
                    tooltip={item.title}
                    size="lg"
                  >
                    <Link
                      to={item.url}
                      className={`flex items-center gap-3 text-base ${collapsed ? "justify-center" : ""}`}
                    >
                      <item.icon className="!h-5 !w-5 shrink-0" />
                      {!collapsed && <span>{item.title}</span>}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/60 p-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={`flex w-full items-center gap-3 rounded-lg p-2 text-start transition-colors hover:bg-sidebar-accent ${collapsed ? "justify-center" : ""}`}
              aria-label={t("user.profile")}
            >
              <Avatar className="h-10 w-10 shrink-0 ring-2 ring-primary/30">
                {profile.avatarDataUrl ? (
                  <AvatarImage src={profile.avatarDataUrl} alt={displayName} />
                ) : null}
                <AvatarFallback className="bg-primary/15 text-primary">{initials}</AvatarFallback>
              </Avatar>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{displayName}</p>
                  <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                </div>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="top" className="w-56">
            <DropdownMenuLabel className="truncate">{displayName}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => navigate({ to: "/teacher/profile" })}
              className="cursor-pointer gap-2 transition-colors hover:bg-primary/10 focus:bg-primary/10"
            >
              <UserRound className="h-4 w-4" />
              {t("user.profile")}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => navigate({ to: "/teacher/settings" })}
              className="cursor-pointer gap-2 transition-colors hover:bg-primary/10 focus:bg-primary/10"
            >
              <Settings className="h-4 w-4" />
              {t("user.settings")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                signOut();
                navigate({ to: "/" });
              }}
              className="cursor-pointer gap-2 text-destructive transition-colors hover:bg-destructive/10 focus:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" />
              {t("user.signout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
