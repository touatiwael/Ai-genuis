import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addReport } from "@/lib/admin-store";

const searchSchema = z.object({ email: z.string().optional() });

export const Route = createFileRoute("/blocked")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [
      { title: "Compte bloqué — MathGenius AI" },
      { name: "description", content: "Ton compte a été bloqué. Envoie un ticket au support." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BlockedPage,
});

function BlockedPage() {
  const { email } = useSearch({ from: "/blocked" });
  const [subject, setSubject] = useState("Demande de déblocage du compte");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState(email ?? "");
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!contact.trim() || !message.trim()) {
      toast.error("Renseigne ton e-mail et un message");
      return;
    }
    addReport({
      fromName: name.trim() || contact,
      fromEmail: contact.trim(),
      fromRole: "student",
      subject: subject.trim() || "Demande de déblocage",
      message: message.trim(),
    });
    setSent(true);
    toast.success("Ticket envoyé à l'administration");
  };

  return (
    <div className="relative min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 py-16">
        <Card className="w-full border-destructive/40 bg-surface/60 shadow-glow">
          <CardContent className="p-8">
            <div className="flex items-start gap-4">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-destructive/15 text-destructive ring-1 ring-destructive/40">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-xs uppercase tracking-widest text-destructive">
                  Accès refusé
                </p>
                <h1 className="mt-1 font-display text-2xl font-bold md:text-3xl">
                  Ton compte est bloqué
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  {email ? (
                    <>
                      L'adresse <span className="font-mono text-foreground">{email}</span> a été
                      bloquée par un administrateur.
                    </>
                  ) : (
                    <>Cette adresse a été bloquée par un administrateur.</>
                  )}{" "}
                  Envoie un ticket de signalement ci-dessous pour demander un déblocage.
                </p>
              </div>
            </div>

            {sent ? (
              <div className="mt-8 rounded-lg border border-success/40 bg-success/10 p-4 text-sm text-success">
                Ton ticket a bien été transmis. Un administrateur va l'examiner et te répondra à
                l'adresse indiquée.
              </div>
            ) : (
              <form onSubmit={submit} className="mt-8 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="blk-name">Nom (facultatif)</Label>
                    <Input
                      id="blk-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Prénom Nom"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="blk-email">Adresse e-mail de contact</Label>
                    <Input
                      id="blk-email"
                      type="email"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="toi@exemple.com"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="blk-subject">Sujet</Label>
                  <Input
                    id="blk-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="blk-message">Message</Label>
                  <Textarea
                    id="blk-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Explique pourquoi tu penses que ton compte devrait être débloqué…"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Button asChild variant="ghost" className="gap-2">
                    <Link to="/signin">
                      <ArrowLeft className="h-4 w-4" /> Retour à la connexion
                    </Link>
                  </Button>
                  <Button type="submit" className="gap-2">
                    <Send className="h-4 w-4" /> Envoyer le ticket
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
