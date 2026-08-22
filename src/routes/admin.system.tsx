import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Cpu, Database, Server, Wifi } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SYSTEM_LOG } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/system")({
  head: () => ({ meta: [{ title: "System — MathGenius AI Admin" }] }),
  component: SystemPage,
});

const SERVICES = [
  { name: "Web App", status: "operational", latency: "42ms", uptime: 99.99 },
  { name: "AI Gateway", status: "degraded", latency: "312ms", uptime: 99.72 },
  { name: "Database", status: "operational", latency: "8ms", uptime: 100 },
  { name: "Auth", status: "operational", latency: "68ms", uptime: 99.98 },
  { name: "Storage", status: "operational", latency: "24ms", uptime: 99.95 },
];

const RESOURCES = [
  { label: "CPU", value: 34, icon: Cpu },
  { label: "Memory", value: 62, icon: Server },
  { label: "DB pool", value: 48, icon: Database },
  { label: "Bandwidth", value: 27, icon: Wifi },
];

function SystemPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-gold">System</p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Platform health</h1>
        <p className="mt-2 text-muted-foreground">
          Live service status, resource usage, and event stream.
        </p>
      </div>

      {/* Services */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {SERVICES.map((s, i) => (
          <motion.div
            key={s.name}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className={cn(s.status === "degraded" && "border-gold/40")}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.name}</p>
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      s.status === "operational" ? "bg-success" : "bg-gold",
                      "animate-pulse",
                    )}
                  />
                </div>
                <p
                  className={cn(
                    "mt-2 font-display text-lg font-bold capitalize",
                    s.status === "operational" ? "text-success" : "text-gold",
                  )}
                >
                  {s.status}
                </p>
                <div className="mt-2 flex justify-between text-[11px] font-mono text-muted-foreground">
                  <span>{s.latency}</span>
                  <span>{s.uptime}%</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Resource usage */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="font-display">Resource usage</CardTitle>
            <CardDescription>Current load across infrastructure.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {RESOURCES.map((r) => (
              <div key={r.label}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <r.icon className="h-3.5 w-3.5 text-muted-foreground" />
                    {r.label}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">{r.value}%</span>
                </div>
                <Progress value={r.value} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Event stream */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display">Event stream</CardTitle>
            <CardDescription>Live system log — most recent first.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 font-mono text-xs">
              {SYSTEM_LOG.map((e) => (
                <div
                  key={e.id}
                  className="flex items-start gap-3 rounded-md border border-border/40 bg-background/40 px-3 py-2"
                >
                  <span className="w-12 shrink-0 text-muted-foreground">{e.ts}</span>
                  <span
                    className={cn(
                      "w-14 shrink-0 rounded px-1.5 py-0.5 text-center text-[10px] font-semibold uppercase",
                      e.severity === "error" && "bg-destructive/15 text-destructive",
                      e.severity === "warn" && "bg-gold/15 text-gold",
                      e.severity === "info" && "bg-primary/15 text-primary",
                    )}
                  >
                    {e.severity}
                  </span>
                  <span className="flex-1 font-sans text-sm">{e.message}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
