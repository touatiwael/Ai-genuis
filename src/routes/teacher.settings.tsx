import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addReport } from "@/lib/admin-store";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { MfaSettings } from "@/components/mfa-settings";

export const Route = createFileRoute("/teacher/settings")({
  head: () => ({ meta: [{ title: "MathGenius AI — Paramètres" }] }),
  component: TeacherSettingsPage,
});

function TeacherSettingsPage() {
  const { t } = useI18n();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const updatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPw || !newPw) return;
    if (newPw !== confirmPw) {
      toast.error(t("settings.password.nomatch"));
      return;
    }
    toast.success(t("settings.password.update"));
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
  };

  const updateEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail) return;
    toast.success(t("settings.email.update"));
    setNewEmail("");
  };

  const sendReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    addReport({
      fromName: user?.displayName ?? "Teacher",
      fromEmail: user?.email ?? "unknown",
      fromRole: "teacher",
      subject: subject.trim(),
      message: message.trim(),
    });
    toast.success(t("settings.report.sent"));
    setSubject("");
    setMessage("");
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">{t("settings.title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("settings.subtitle")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("settings.password")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={updatePassword} className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="cur">{t("settings.password.current")}</Label>
              <Input
                id="cur"
                type="password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="new">{t("settings.password.new")}</Label>
              <Input
                id="new"
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="conf">{t("settings.password.confirm")}</Label>
              <Input
                id="conf"
                type="password"
                value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)}
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit">{t("settings.password.update")}</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>{t("settings.email")}</CardTitle>
          <CardDescription>{user?.email}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={updateEmail} className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="ne">{t("settings.email.new")}</Label>
              <Input
                id="ne"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit">{t("settings.email.update")}</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="mt-4">
        <MfaSettings />
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>{t("settings.report")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={sendReport} className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="subj">{t("settings.report.subject")}</Label>
              <Input id="subj" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="msg">{t("settings.report.message")}</Label>
              <Textarea
                id="msg"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit">{t("settings.report.send")}</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="mt-8 flex justify-end">
        <Button
          variant="destructive"
          onClick={() => {
            signOut();
            navigate({ to: "/" });
          }}
          className="gap-2"
        >
          <LogOut className="h-4 w-4" />
          {t("settings.signout")}
        </Button>
      </div>
    </div>
  );
}
