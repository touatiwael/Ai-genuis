import { Link, useRouterState } from "@tanstack/react-router";
import { BarChart3, ClipboardList, LayoutDashboard, Users } from "lucide-react";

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
  { title: "Overview", url: "/teacher", icon: LayoutDashboard },
  { title: "Classes", url: "/teacher/classes", icon: Users },
  { title: "Assignments", url: "/teacher/assignments", icon: ClipboardList },
  { title: "Analytics", url: "/teacher/analytics", icon: BarChart3 },
];

export function TeacherSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const currentPath = useRouterState({ select: (r) => r.location.pathname });
  const isActive = (path: string) =>
    path === "/teacher" ? currentPath === "/teacher" : currentPath.startsWith(path);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border/60">
        <Link to="/teacher" className="flex items-center gap-2 px-2 py-1.5">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary shadow-glow">
            <span className="font-display text-sm font-bold text-primary-foreground">∑</span>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold tracking-tight">MathGenius</p>
              <p className="truncate text-[10px] uppercase tracking-widest text-muted-foreground">Educator</p>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Teach</SidebarGroupLabel>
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
          <div className="rounded-lg bg-gold/10 p-3 text-xs ring-1 ring-gold/20">
            <p className="font-display font-semibold text-gold">92 active students</p>
            <p className="mt-1 text-muted-foreground">Across 4 classes this week.</p>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
