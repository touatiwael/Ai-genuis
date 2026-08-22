import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AlertTriangle, Check, X } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CONTENT_QUEUE, type ContentItem } from "@/lib/admin-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/content")({
  head: () => ({ meta: [{ title: "Content Moderation — MathGenius AI Admin" }] }),
  component: ContentPage,
});

type Filter = "all" | ContentItem["status"];

function ContentPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [decisions, setDecisions] = useState<Record<string, "approved" | "rejected">>({});
  const items = CONTENT_QUEUE.filter((c) => filter === "all" || c.status === filter);

  const decide = (id: string, action: "approved" | "rejected", title: string) => {
    setDecisions((d) => ({ ...d, [id]: action }));
    toast.success(action === "approved" ? `Approved "${title}"` : `Rejected "${title}"`);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-gold">Content moderation</p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Review queue</h1>
        <p className="mt-2 text-muted-foreground">
          Approve or reject content before it reaches classrooms.
        </p>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)} className="mt-6">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="flagged">Flagged</TabsTrigger>
          <TabsTrigger value="approved">Approved</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="mt-6 grid gap-4">
        {items.map((c, i) => {
          const decision = decisions[c.id];
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card
                className={cn(
                  "transition-colors",
                  c.status === "flagged" && !decision && "border-destructive/40",
                  decision === "approved" && "border-success/40 bg-success/5",
                  decision === "rejected" && "opacity-60",
                )}
              >
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">{c.type}</Badge>
                        {c.status === "flagged" && (
                          <Badge
                            variant="outline"
                            className="border-destructive/50 text-destructive"
                          >
                            <AlertTriangle className="mr-1 h-3 w-3" /> Flagged by user
                          </Badge>
                        )}
                        {c.status === "pending" && (
                          <Badge variant="outline" className="border-gold/50 text-gold">
                            Pending review
                          </Badge>
                        )}
                        {c.status === "approved" && (
                          <Badge variant="outline" className="border-success/50 text-success">
                            Approved
                          </Badge>
                        )}
                        {decision && (
                          <Badge
                            variant="outline"
                            className={cn(
                              decision === "approved"
                                ? "border-success/50 text-success"
                                : "border-destructive/50 text-destructive",
                            )}
                          >
                            {decision === "approved" ? "You approved" : "You rejected"}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="mt-2 font-display text-lg">{c.title}</CardTitle>
                      <CardDescription className="mt-1">
                        Submitted by <span className="text-foreground">{c.author}</span> ·{" "}
                        {c.submitted}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toast(`Opening "${c.title}"`)}
                      >
                        Preview
                      </Button>
                      {c.status !== "approved" && !decision && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-destructive/40 text-destructive hover:bg-destructive/10"
                            onClick={() => decide(c.id, "rejected", c.title)}
                          >
                            <X className="mr-1 h-4 w-4" /> Reject
                          </Button>
                          <Button
                            size="sm"
                            className="bg-success text-success-foreground hover:bg-success/90"
                            onClick={() => decide(c.id, "approved", c.title)}
                          >
                            <Check className="mr-1 h-4 w-4" /> Approve
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg bg-surface/60 p-4 text-sm text-muted-foreground ring-1 ring-border/60">
                    <p className="font-mono text-[11px] uppercase tracking-widest text-primary">
                      Preview snippet
                    </p>
                    <p className="mt-1.5">
                      This lesson explores the topic through Socratic prompts and interactive
                      practice. Full preview available in the reviewer.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
        {items.length === 0 && (
          <p className="rounded-lg border border-border bg-surface/40 p-8 text-center text-sm text-muted-foreground">
            Nothing here. Great job clearing the queue.
          </p>
        )}
      </div>
    </div>
  );
}
