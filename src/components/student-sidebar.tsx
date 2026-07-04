import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, Dumbbell, LayoutDashboard, LineChart, Sparkles } from "lucide-react";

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

const items = [
  { title: "Overview", url: "/student", icon: LayoutDashboard },
  { title: "Lessons", url: "/student/lessons", icon: BookOpen },
  { title: "Practice", url: "/student/practice", icon: Dumbbell },
  { title: "AI Tutor", url: "/student/tutor", icon: Sparkles },
  { title: "Progress", url: "/student/progress", icon: LineChart },
];

export function StudentSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const currentPath = useRouterState({ select: (r) => r.location.pathname });
  const isActive = (path: string) =>
    path === "/student" ? currentPath === "/student" : currentPath.startsWith(path);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border/60">
        <Link to="/student" className="flex items-center gap-2 px-2 py-1.5">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary shadow-glow">
            <span className="font-display text-sm font-bold text-primary-foreground">∑</span>
          </div>
          {!collapsed && (
            <span className="font-display text-base font-semibold tracking-tight">MathGenius</span>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Learn</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <Link to={item.url} className="flex items-center gap-2">
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/60">
        {!collapsed && (
          <div className="rounded-lg bg-primary/10 p-3 text-xs ring-1 ring-primary/20">
            <p className="font-display font-semibold text-primary">Keep the streak</p>
            <p className="mt-1 text-muted-foreground">15 min today keeps momentum going.</p>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
