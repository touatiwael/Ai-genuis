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
import { useI18n } from "@/lib/i18n";

export function TeacherSidebar() {
  const { state } = useSidebar();
  const { t, dir } = useI18n();
  const collapsed = state === "collapsed";
  const currentPath = useRouterState({ select: (r) => r.location.pathname });
  const isActive = (path: string) =>
    path === "/teacher" ? currentPath === "/teacher" : currentPath.startsWith(path);

  const items = [
    { title: t("teacher.sidebar.overview"), url: "/teacher", icon: LayoutDashboard },
    { title: t("teacher.sidebar.classes"), url: "/teacher/classes", icon: Users },
    { title: t("teacher.sidebar.assignments"), url: "/teacher/assignments", icon: ClipboardList },
    { title: t("teacher.sidebar.analytics"), url: "/teacher/analytics", icon: BarChart3 },
  ];

  return (
    <Sidebar collapsible="icon" side={dir === "rtl" ? "right" : "left"}>
      <SidebarHeader className="border-b border-sidebar-border/60">
        <Link to="/teacher" className="flex items-center gap-2 px-2 py-1.5">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary shadow-glow">
            <span className="font-display text-sm font-bold text-primary-foreground">∑</span>
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold tracking-tight">MathGenius</p>
              <p className="truncate text-[10px] uppercase tracking-widest text-muted-foreground">{t("teacher.brand.role")}</p>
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
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <Link to={item.url} className="flex items-center gap-2">
                      <item.icon className="h-4 w-4 shrink-0" />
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
            <p className="font-display font-semibold text-gold">{t("teacher.sidebar.footer.title", { n: 92 })}</p>
            <p className="mt-1 text-muted-foreground">{t("teacher.sidebar.footer.desc", { n: 4 })}</p>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
