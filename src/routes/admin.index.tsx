import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Activity, ArrowRight, FileCheck, TrendingUp, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/auth";
import { CONTENT_QUEUE, GROWTH_TREND, ORG_USERS, SYSTEM_LOG } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Overview — MathGenius AI" },
      {
        name: "description",
        content: "Platform health, user growth, moderation queue, and live system events.",
      },
    ],
  }),
  component: AdminOverview,
});

function AdminOverview() {
  const { user } = useAuth();
  const students = ORG_USERS.filter((u) => u.role === "student").length;
  const teachers = ORG_USERS.filter((u) => u.role === "teacher").length;
  const pending = CONTENT_QUEUE.filter((c) => c.status === "pending").length;
  const flagged = CONTENT_QUEUE.filter((c) => c.status === "flagged").length;
  const latest = GROWTH_TREND[GROWTH_TREND.length - 1];
  const prior = GROWTH_TREND[GROWTH_TREND.length - 2];
  const growth = Math.round(((latest.users - prior.users) / prior.users) * 100);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="font-mono text-xs uppercase tracking-widest text-gold">Overview</p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          Command center, {user?.displayName}
        </h1>
        <p className="mt-2 text-muted-foreground">
          {pending + flagged} items in the moderation queue. Growth is up {growth}% MoM.
        </p>
      </motion.div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          icon={Users}
          label="Total users"
          value={latest.users.toLocaleString()}
          suffix={`${students} learners · ${teachers} educators`}
          tone="primary"
        />
        <Stat
          icon={TrendingUp}
          label="Monthly growth"
          value={`+${growth}%`}
          suffix="vs. last month"
          tone="success"
        />
        <Stat
          icon={Activity}
          label="Sessions (30d)"
          value={latest.sessions.toLocaleString()}
          tone="primary"
        />
        <Stat
          icon={FileCheck}
          label="Moderation queue"
          value={String(pending + flagged)}
          suffix={`${pending} pending · ${flagged} flagged`}
          tone="gold"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Growth chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <CardTitle className="font-display">Growth</CardTitle>
                <CardDescription>Users and sessions over the last 6 months.</CardDescription>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-primary" /> Users
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-gold" /> Sessions
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-56">
              <GrowthChart data={GROWTH_TREND} />
            </div>
          </CardContent>
        </Card>

        {/* System log */}
        <Card>
          <CardHeader>
            <div className="flex items-baseline justify-between">
              <div>
                <CardTitle className="font-display">System events</CardTitle>
                <CardDescription>Last 24 hours.</CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/admin/system">
                  All <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {SYSTEM_LOG.slice(0, 5).map((e) => (
              <div
                key={e.id}
                className="flex items-start gap-3 rounded-lg border border-border/60 bg-background/40 p-3"
              >
                <span
                  className={cn(
                    "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                    e.severity === "error" && "bg-destructive",
                    e.severity === "warn" && "bg-gold",
                    e.severity === "info" && "bg-primary",
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm">{e.message}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">{e.ts}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Moderation shortcuts */}
      <Card className="mt-6 border-gold/30 bg-gradient-to-br from-surface to-gold/5">
        <CardHeader>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <CardTitle className="font-display">Awaiting review</CardTitle>
              <CardDescription>Content teachers submitted for approval.</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/content">
                Open queue <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {CONTENT_QUEUE.filter((c) => c.status !== "approved")
              .slice(0, 4)
              .map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-background/40 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{c.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {c.type} · {c.author} · {c.submitted}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      c.status === "flagged" && "border-destructive/50 text-destructive",
                      c.status === "pending" && "border-gold/50 text-gold",
                    )}
                  >
                    {c.status}
                  </Badge>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  suffix,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  suffix?: string;
  tone: "primary" | "gold" | "success";
}) {
  const t =
    tone === "gold"
      ? "bg-gold/15 text-gold ring-gold/30"
      : tone === "success"
        ? "bg-success/15 text-success ring-success/30"
        : "bg-primary/15 text-primary ring-primary/30";
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className={`grid h-10 w-10 place-items-center rounded-lg ring-1 ${t}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-0.5 font-display text-2xl font-bold">{value}</p>
          {suffix && <p className="truncate text-[11px] text-muted-foreground">{suffix}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function GrowthChart({ data }: { data: { month: string; users: number; sessions: number }[] }) {
  const W = 600;
  const H = 220;
  const pad = 28;
  const maxU = Math.max(...data.map((d) => d.users));
  const maxS = Math.max(...data.map((d) => d.sessions));
  const stepX = (W - pad * 2) / (data.length - 1);
  const yU = (v: number) => pad + (H - pad * 2) * (1 - v / maxU);
  const yS = (v: number) => pad + (H - pad * 2) * (1 - v / maxS);
  const pathU = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${pad + i * stepX} ${yU(d.users)}`)
    .join(" ");
  const pathS = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${pad + i * stepX} ${yS(d.sessions)}`)
    .join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full">
      {[0, 1, 2, 3].map((i) => {
        const yy = pad + ((H - pad * 2) * i) / 3;
        return (
          <line
            key={i}
            x1={pad}
            x2={W - pad}
            y1={yy}
            y2={yy}
            stroke="oklch(1 0 0 / 0.08)"
            strokeDasharray="2 4"
          />
        );
      })}
      <motion.path
        d={pathS}
        fill="none"
        stroke="oklch(0.78 0.15 75)"
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
      <motion.path
        d={pathU}
        fill="none"
        stroke="oklch(0.58 0.22 265)"
        strokeWidth="2.5"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, ease: "easeOut", delay: 0.15 }}
      />
      {data.map((d, i) => {
        const x = pad + i * stepX;
        return (
          <g key={d.month}>
            <circle cx={x} cy={yU(d.users)} r="3" fill="oklch(0.58 0.22 265)" />
            <circle cx={x} cy={yS(d.sessions)} r="3" fill="oklch(0.78 0.15 75)" />
            <text
              x={x}
              y={H - 8}
              textAnchor="middle"
              className="fill-current text-[10px] text-muted-foreground"
            >
              {d.month}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
