import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Ban,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UploadCloud,
  UserCircle2,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  addInvitedUser,
  blockEmail,
  deleteUser,
  isEmailBlocked,
  unblockEmail,
  useBlockedEmails,
  useMergedUsers,
} from "@/lib/admin-store";
import { type OrgUser } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/users")({
  head: () => ({ meta: [{ title: "Users — MathGenius AI Admin" }] }),
  component: UsersPage,
});

type RoleFilter = "all" | OrgUser["role"];

function UsersPage() {
  const [role, setRole] = useState<RoleFilter>("all");
  const [q, setQ] = useState("");
  const [profileUser, setProfileUser] = useState<OrgUser | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const users = useMergedUsers();
  useBlockedEmails(); // subscribe for re-render on block/unblock

  const filtered = useMemo(() => {
    return users
      .filter((u) => role === "all" || u.role === role)
      .filter((u) => {
        const s = q.toLowerCase();
        return !s || u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s);
      });
  }, [users, role, q]);

  const counts = useMemo(
    () => ({
      all: users.length,
      student: users.filter((u) => u.role === "student").length,
      teacher: users.filter((u) => u.role === "teacher").length,
      admin: users.filter((u) => u.role === "admin").length,
    }),
    [users],
  );

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-gold">Users</p>
          <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">User management</h1>
          <p className="mt-2 text-muted-foreground">
            Invite, suspend, and audit every account on the platform.
          </p>
        </div>
        <Button className="gap-2" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Tabs value={role} onValueChange={(v) => setRole(v as RoleFilter)}>
          <TabsList>
            <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
            <TabsTrigger value="student">Students ({counts.student})</TabsTrigger>
            <TabsTrigger value="teacher">Teachers ({counts.teacher})</TabsTrigger>
            <TabsTrigger value="admin">Admins ({counts.admin})</TabsTrigger>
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
                {filtered.map((u, i) => {
                  const blocked = isEmailBlocked(u.email);
                  return (
                    <motion.tr
                      key={u.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.03 }}
                      onClick={() => setProfileUser(u)}
                      className="cursor-pointer border-b border-border/40 last:border-0 hover:bg-surface/40"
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
                      <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label="Actions">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuLabel>Manage user</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setProfileUser(u)}>
                              <UserCircle2 className="mr-2 h-4 w-4" /> View profile
                            </DropdownMenuItem>
                            {blocked ? (
                              <DropdownMenuItem
                                onClick={() => {
                                  unblockEmail(u.email);
                                  toast.success(`Unblocked ${u.email}`);
                                }}
                              >
                                <ShieldCheck className="mr-2 h-4 w-4" /> Unblock email
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                onClick={() => {
                                  blockEmail(u.email);
                                  toast.warning(`Blocked ${u.email}`);
                                }}
                              >
                                <Ban className="mr-2 h-4 w-4" /> Block email
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Delete account for ${u.name} (${u.email})? This cannot be undone.`,
                                  )
                                ) {
                                  deleteUser(u.id);
                                  toast.success(`Deleted ${u.name}`);
                                }
                              }}
                            >
                              <Trash2 className="mr-2 h-4 w-4" /> Delete account
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </motion.tr>
                  );
                })}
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

      <UserProfileDialog user={profileUser} onClose={() => setProfileUser(null)} />
      <AddUserDialog open={addOpen} onOpenChange={setAddOpen} />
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
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${map[status]}`}
    >
      {status}
    </span>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

// ---------- Profile dialog ----------
function UserProfileDialog({ user, onClose }: { user: OrgUser | null; onClose: () => void }) {
  return (
    <Dialog open={!!user} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        {user && (
          <>
            <DialogHeader>
              <DialogTitle>User profile</DialogTitle>
              <DialogDescription>Account details linked to {user.email}.</DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-4 py-2">
              <div className="grid h-14 w-14 place-items-center rounded-full bg-primary/15 text-base font-semibold text-primary">
                {initials(user.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-semibold">{user.name}</p>
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3 rounded-lg border border-border/60 bg-surface/40 p-4 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">Role</dt>
                <dd className="mt-0.5 capitalize">{user.role}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">Status</dt>
                <dd className="mt-0.5 capitalize">{user.status}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">Joined</dt>
                <dd className="mt-0.5">{user.joined}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                  Last active
                </dt>
                <dd className="mt-0.5">{user.lastActive}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs uppercase tracking-wider text-muted-foreground">User ID</dt>
                <dd className="mt-0.5 truncate font-mono text-xs">{user.id}</dd>
              </div>
            </dl>
            <DialogFooter>
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ---------- Add / invite dialog ----------
function AddUserDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [adminEmail, setAdminEmail] = useState("");
  const [teacherEmail, setTeacherEmail] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [note, setNote] = useState("");
  const [bulkStatus, setBulkStatus] = useState<string>("");
  const fileRef = useRef<HTMLInputElement>(null);

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const inviteAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailRe.test(adminEmail)) {
      toast.error("Enter a valid email address");
      return;
    }
    addInvitedUser({ email: adminEmail, role: "admin" });
    toast.success(`Admin invite sent to ${adminEmail}`, {
      description: "They'll receive an email confirming their new admin access.",
    });
    setAdminEmail("");
    onOpenChange(false);
  };

  const inviteTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailRe.test(teacherEmail)) {
      toast.error("Enter a valid email address");
      return;
    }
    addInvitedUser({
      email: teacherEmail,
      name: teacherName.trim() || undefined,
      role: "teacher",
    });
    toast.success(`Teacher invite sent to ${teacherEmail}`, {
      description: "They'll receive a branded email to join MathGenius AI.",
    });
    setTeacherEmail("");
    setTeacherName("");
    setNote("");
    onOpenChange(false);
  };

  const handleFile = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      toast.error("File too large (max 2 MB)");
      return;
    }
    const text = await file.text();
    const emails = Array.from(
      new Set(
        text
          .split(/[\s,;]+/)
          .map((s) => s.trim())
          .filter((s) => emailRe.test(s)),
      ),
    );
    if (emails.length === 0) {
      setBulkStatus("No valid email addresses found in file.");
      toast.error("No valid email addresses found");
      return;
    }
    emails.forEach((e) => addInvitedUser({ email: e, role: "student" }));
    setBulkStatus(
      `Queued invitations for ${emails.length} address${emails.length === 1 ? "" : "es"}.`,
    );
    toast.success(`Sent ${emails.length} invitation${emails.length === 1 ? "" : "s"}`);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) setBulkStatus("");
      }}
    >
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add users</DialogTitle>
          <DialogDescription>
            Grant admin access, invite a teacher, or bulk-invite from a CSV/TXT file.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="admin" className="mt-2">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="admin">Admin</TabsTrigger>
            <TabsTrigger value="teacher">Teacher</TabsTrigger>
            <TabsTrigger value="bulk">Bulk CSV</TabsTrigger>
          </TabsList>

          <TabsContent value="admin" className="mt-4">
            <form onSubmit={inviteAdmin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-email">Admin email</Label>
                <Input
                  id="admin-email"
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="new-admin@school.edu"
                  required
                />
                <p className="text-xs text-muted-foreground">
                  An automated branded email will notify this person that they now have admin access
                  to MathGenius AI.
                </p>
              </div>
              <DialogFooter>
                <Button type="submit" className="gap-2">
                  <ShieldCheck className="h-4 w-4" /> Grant admin & send email
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>

          <TabsContent value="teacher" className="mt-4">
            <form onSubmit={inviteTeacher} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="teacher-name">Name (optional)</Label>
                  <Input
                    id="teacher-name"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    placeholder="Ms. Rivera"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="teacher-email">Email</Label>
                  <Input
                    id="teacher-email"
                    type="email"
                    value={teacherEmail}
                    onChange={(e) => setTeacherEmail(e.target.value)}
                    placeholder="rivera@school.edu"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="teacher-note">Personal note (optional)</Label>
                <Textarea
                  id="teacher-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="Add a short welcome message included in the email…"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                We'll send a branded invitation styled like the app so they can create their teacher
                account.
              </p>
              <DialogFooter>
                <Button type="submit" className="gap-2">
                  <Send className="h-4 w-4" /> Send teacher invite
                </Button>
              </DialogFooter>
            </form>
          </TabsContent>

          <TabsContent value="bulk" className="mt-4">
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border/60 bg-surface/30 p-8 text-center transition-colors hover:border-primary/50 hover:bg-surface/60"
              >
                <UploadCloud className="h-8 w-8 text-primary" />
                <p className="text-sm font-medium">Upload a CSV or TXT file</p>
                <p className="text-xs text-muted-foreground">
                  One email per line, or comma / semicolon separated. Max 2 MB.
                </p>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.txt,text/csv,text/plain"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFile(f);
                  e.target.value = "";
                }}
              />
              {bulkStatus && (
                <p className="rounded-md border border-border/60 bg-surface/40 p-3 text-sm text-muted-foreground">
                  {bulkStatus}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Each valid email receives an automated invitation to join MathGenius AI.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
