import { useRouter } from "@tanstack/react-router";
import { AlertTriangle, Home, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/**
 * Reusable error boundary component for TanStack route errorComponent.
 * Shows a styled error card with retry and home navigation options.
 */
export function RouteErrorBoundary({ error }: { error: Error }) {
  const router = useRouter();

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <Card className="mx-auto max-w-md space-y-4 border-destructive/30 bg-destructive/5 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10">
          <AlertTriangle className="h-7 w-7 text-destructive" />
        </div>
        <h2 className="text-xl font-bold">Something went wrong</h2>
        <p className="text-sm text-muted-foreground">
          {error?.message || "An unexpected error occurred. Please try again."}
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.navigate({ to: "/" })}
            className="gap-2"
          >
            <Home className="h-4 w-4" />
            Home
          </Button>
          <Button size="sm" onClick={() => window.location.reload()} className="gap-2">
            <RotateCw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      </Card>
    </div>
  );
}

/**
 * Reusable 404 component for TanStack route notFoundComponent.
 * Shows a styled card with navigation back home.
 */
export function RouteNotFound() {
  const router = useRouter();

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <Card className="mx-auto max-w-md space-y-4 p-8 text-center">
        <div className="text-6xl font-bold text-muted-foreground/30">404</div>
        <h2 className="text-xl font-bold">Page not found</h2>
        <p className="text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.navigate({ to: "/" })}
          className="gap-2"
        >
          <Home className="h-4 w-4" />
          Back to home
        </Button>
      </Card>
    </div>
  );
}
