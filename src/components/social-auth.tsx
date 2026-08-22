import { toast } from "sonner";
import { Button } from "@/components/ui/button";

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C33.9 6.1 29.2 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.9 1.2 8 3l5.7-5.7C33.9 6.1 29.2 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.1 0 9.8-2 13.3-5.2l-6.1-5.2C29.2 35 26.7 36 24 36c-5.3 0-9.7-3.4-11.3-8l-6.5 5C9.6 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.2 5.6l6.1 5.2C41 34.8 44 29.8 44 24c0-1.2-.1-2.3-.4-3.5z"
      />
    </svg>
  );
}

function AppleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M16.365 1.43c0 1.14-.42 2.22-1.19 3.06-.83.9-2.17 1.6-3.28 1.52-.14-1.09.4-2.23 1.14-3.02.83-.9 2.24-1.55 3.33-1.56zM20.5 17.35c-.55 1.27-.82 1.84-1.54 2.96-1 1.56-2.41 3.5-4.16 3.52-1.55.02-1.95-1.01-4.06-1-2.11.02-2.55 1.02-4.1 1-1.75-.02-3.09-1.78-4.09-3.34-2.79-4.36-3.09-9.48-1.36-12.2 1.22-1.94 3.15-3.08 4.97-3.08 1.84 0 3 1.01 4.53 1.01 1.49 0 2.4-1.01 4.53-1.01 1.62 0 3.34.88 4.55 2.4-4 2.19-3.34 7.9.73 9.74z" />
    </svg>
  );
}

function MicrosoftIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path fill="#F25022" d="M1 1h10v10H1z" />
      <path fill="#7FBA00" d="M13 1h10v10H13z" />
      <path fill="#00A4EF" d="M1 13h10v10H1z" />
      <path fill="#FFB900" d="M13 13h10v10H13z" />
    </svg>
  );
}

export function SocialAuth({ label }: { label: string }) {
  const handleOAuth = async (provider: "google" | "apple" | "azure") => {
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/api/auth-callback`,
        },
      });
    } catch (error) {
      toast.error(`Connexion échouée.`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => handleOAuth("google")}
          aria-label="Continue with Google"
        >
          <GoogleIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => handleOAuth("apple")}
          aria-label="Continue with Apple"
        >
          <AppleIcon className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => handleOAuth("azure")}
          aria-label="Continue with Microsoft"
        >
          <MicrosoftIcon className="h-4 w-4" />
        </Button>
      </div>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border/60" />
        </div>
        <div className="relative flex justify-center text-[10px] font-mono uppercase tracking-widest">
          <span className="bg-surface/70 px-3 text-muted-foreground">{label}</span>
        </div>
      </div>
    </div>
  );
}
