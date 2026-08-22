import { createFileRoute } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useReviewQueue } from "@/lib/teacher-data";
import { CheckCircle, Clock, Search, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/teacher/review")({
  head: () => ({ meta: [{ title: "Review Queue — MathGenius" }] }),
  component: TeacherReviewPage,
});

function TeacherReviewPage() {
  const { data: queue = [], isLoading } = useReviewQueue();
  const pendingCount = queue.filter((q) => q.attemptStatus === "pending").length;

  return (
    <div className="space-y-6 p-6 pb-20 md:p-8 md:pb-8">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Review Queue</h1>
          <p className="text-muted-foreground mt-1">Review and grade manual student submissions</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="px-3 py-1 text-sm font-medium">
            {pendingCount} Pending
          </Badge>
        </div>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search students or topics..." className="pl-9 bg-card" />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            Filter by Class
          </Button>
          <Button variant="outline" size="sm">
            Oldest First
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground animate-pulse">
          Loading queue...
        </div>
      ) : queue.length === 0 ? (
        <Card className="border-dashed bg-transparent shadow-none">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CheckCircle className="h-8 w-8" />
            </div>
            <h3 className="mt-4 text-xl font-bold">All caught up!</h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-sm">
              There are no pending submissions waiting for your review. Great job!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {queue.map((item) => (
            <Card key={item.id} className="overflow-hidden hover:shadow-md transition-shadow group">
              <div className="flex flex-col md:flex-row md:items-center">
                <div className="flex-1 p-6 space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-lg">{item.studentName}</h3>
                    <Badge variant="outline" className="text-xs">
                      {item.className}
                    </Badge>
                    {item.attemptStatus === "pending" && (
                      <Badge className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border-amber-500/20">
                        Needs Review
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <ExternalLink className="h-4 w-4" />
                      Topic: {item.topic}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      Submitted{" "}
                      {formatDistanceToNow(new Date(item.submittedAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
                <div className="border-t md:border-t-0 md:border-l bg-muted/20 p-6 flex items-center justify-end md:justify-center w-full md:w-48">
                  <Button className="w-full md:w-auto">Review Submission</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
