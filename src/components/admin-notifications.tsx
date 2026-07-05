import { formatDistanceToNow } from "@/lib/utils";
import { Bell, CheckCheck } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { markAllReportsRead, useReports } from "@/lib/admin-store";

export function AdminNotificationBell() {
  const reports = useReports();
  const [open, setOpen] = useState(false);
  const unread = reports.filter((r) => !r.read).length;

  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v && unread > 0) {
          // Mark as read shortly after opening so the badge updates
          setTimeout(() => markAllReportsRead(), 800);
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-none text-destructive-foreground ring-2 ring-background">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 p-0">
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Reports</p>
            <p className="text-[11px] text-muted-foreground">
              {reports.length} total · {unread} new
            </p>
          </div>
          {reports.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-xs"
              onClick={() => markAllReportsRead()}
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </Button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {reports.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">
              No reports submitted yet.
            </p>
          ) : (
            <ul>
              {reports.map((r) => (
                <li
                  key={r.id}
                  className="flex gap-3 border-b border-border/40 px-4 py-3 last:border-0 hover:bg-surface/40"
                >
                  <div
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      r.read ? "bg-muted-foreground/30" : "bg-primary"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-medium">{r.subject}</p>
                      <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                        {formatDistanceToNow(r.ts)}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                      {r.message}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      <span className="capitalize">{r.fromRole}</span> · {r.fromName}{" "}
                      <span className="text-muted-foreground/60">({r.fromEmail})</span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
