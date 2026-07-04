import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { MoreHorizontal, Search, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ORG_USERS, type OrgUser } from "@/lib/admin-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users")({
  head: () => ({ meta: [{ title: "Users — MathGenius AI Admin" }] }),
  component: UsersPage,
});

type RoleFilter = "all" | OrgUser["role"];

function UsersPage() {
  const [role, setRole] = useState<RoleFilter>("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    return ORG_USERS.filter((u) => (role === "all" || u.role === role))
      .filter((u) => {
        const s = q.toLowerCase();
        return !s || u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s);
      });
  }, [role, q]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-gold">Users</p>
          <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">User management</h1>
          <p className="mt-2 text-muted-foreground">Invite, suspend, and audit every account on the platform.</p>
        </div>
        <Button className="gap-2" onClick={() => toast.success("Invite composer coming online soon")}>
          <UserPlus className="h-4 w-4" /> Invite user
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Tabs value={role} onValueChange={(v) => setRole(v as RoleFilter)}>
          <TabsList>
            <TabsTrigger value="all">All ({ORG_USERS.length})</TabsTrigger>
            <TabsTrigger value="student">Students</TabsTrigger>
            <TabsTrigger value="teacher">Teachers</TabsTrigger>
            <TabsTrigger value="admin">Admins</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative ml-auto min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name or email…"
            className="pl-9"
          />
        </div>
      </div>

      <Card className="mt-6">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="p-4 font-medium">User</th>
                  <th className="p-4 font-medium">Role</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Joined</th>
                  <th className="p-4 font-medium">Last active</th>
                  <th className="p-4" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => (
                  <motion.tr
                    key={u.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-border/40 last:border-0 hover:bg-surface/40"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                          {initials(u.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{u.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge
                        variant="outline"
                        className={cn(
                          u.role === "admin" && "border-gold/50 text-gold",
                          u.role === "teacher" && "border-primary/50 text-primary",
                        )}
                      >
                        {u.role}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <StatusPill status={u.status} />
                    </td>
                    <td className="p-4 text-xs text-muted-foreground">{u.joined}</td>
                    <td className="p-4 text-xs text-muted-foreground">{u.lastActive}</td>
                    <td className="p-4 text-right">
                      <Button variant="ghost" size="icon" aria-label="More">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </td>
                  </motion.tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-sm text-muted-foreground">
                      No users match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatusPill({ status }: { status: OrgUser["status"] }) {
  const map = {
    active: "bg-success/15 text-success ring-1 ring-success/30",
    invited: "bg-primary/15 text-primary ring-1 ring-primary/30",
    suspended: "bg-destructive/15 text-destructive ring-1 ring-destructive/30",
  } as const;
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${map[status]}`}>
      {status}
    </span>
  );
}

function initials(name: string) {
  return name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
}
