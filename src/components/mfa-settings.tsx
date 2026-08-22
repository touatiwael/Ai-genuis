import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";

export function MfaSettings() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-warning" />
          Authentification à deux facteurs (2FA)
        </CardTitle>
        <CardDescription>
          Protégez votre compte avec une étape de sécurité supplémentaire lors de la connexion.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            La configuration de l'authentification à deux facteurs sera bientôt disponible.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
