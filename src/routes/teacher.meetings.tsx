import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { CalendarClock, Copy, ExternalLink, History, Pencil, Send, Trash2, Video } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  addMeeting,
  deleteMeeting,
  setMeetingHistoryPublic,
  updateMeeting,
  useMeetings,
  type ZoomMeeting,
} from "@/lib/meetings-store";
import { CLASSES, STUDENTS } from "@/lib/teacher-data";

export const Route = createFileRoute("/teacher/meetings")({
  head: () => ({ meta: [{ title: "MathGenius AI — Zoom" }] }),
  component: MeetingsPage,
});

const isZoomUrl = (s: string) => /^https?:\/\/([a-z0-9-]+\.)?zoom\.(us|com)\//i.test(s.trim());

function MeetingsPage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const meetings = useMeetings();
  const [editing, setEditing] = useState<ZoomMeeting | null>(null);

  const [className, setClassName] = useState(CLASSES[0]?.name ?? "");
  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [durationMin, setDurationMin] = useState(60);
  const [zoomUrl, setZoomUrl] = useState("");
  const [notes, setNotes] = useState("");

  const localeTag = lang === "tn" ? "ar-TN" : "fr-FR";

  const rosterCount = useMemo(
    () => STUDENTS.filter((s) => s.className === className).length,
    [className],
  );

  const reset = () => {
    setTitle("");
    setStartsAt("");
    setDurationMin(60);
    setZoomUrl("");
    setNotes("");
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !startsAt || !className || !zoomUrl.trim()) {
      toast.error(t("teacher.meetings.err.required"));
      return;
    }
    if (!isZoomUrl(zoomUrl)) {
      toast.error(t("teacher.meetings.err.zoom"));
      return;
    }
    const meeting = addMeeting({
      title: title.trim(),
      className,
      startsAt: new Date(startsAt).toISOString(),
      durationMin: Number(durationMin) || 60,
      zoomUrl: zoomUrl.trim(),
      notes: notes.trim() || undefined,
      createdByEmail: user?.email,
    });
    toast.success(
      t("teacher.meetings.toast.sent", { title: meeting.title, n: rosterCount }),
      { description: t("teacher.meetings.toast.desc") },
    );
    reset();
  };

  const upcoming = meetings.filter(
    (m) => new Date(m.startsAt).getTime() + m.durationMin * 60_000 > Date.now(),
  );
  const past = meetings.filter(
    (m) => new Date(m.startsAt).getTime() + m.durationMin * 60_000 <= Date.now(),
  );

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-primary">
            {t("teacher.meetings.tag")}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">
            {t("teacher.meetings.title")}
          </h1>
          <p className="mt-2 text-muted-foreground">{t("teacher.meetings.subtitle")}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display">
              <Video className="h-5 w-5 text-primary" />
              {t("teacher.meetings.form.title")}
            </CardTitle>
            <CardDescription>{t("teacher.meetings.form.desc")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <Label>{t("teacher.meetings.field.class")}</Label>
                <Select value={className} onValueChange={setClassName}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CLASSES.map((c) => (
                      <SelectItem key={c.id} value={c.name}>
                        {c.name} ({c.studentCount})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mt-title">{t("teacher.meetings.field.title")}</Label>
                <Input
                  id="mt-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t("teacher.meetings.field.title.ph")}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="mt-when">{t("teacher.meetings.field.when")}</Label>
                  <Input
                    id="mt-when"
                    type="datetime-local"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mt-dur">{t("teacher.meetings.field.duration")}</Label>
                  <Input
                    id="mt-dur"
                    type="number"
                    min={15}
                    max={240}
                    step={15}
                    value={durationMin}
                    onChange={(e) => setDurationMin(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mt-url">{t("teacher.meetings.field.zoom")}</Label>
                <Input
                  id="mt-url"
                  type="url"
                  value={zoomUrl}
                  onChange={(e) => setZoomUrl(e.target.value)}
                  placeholder={t("teacher.meetings.field.zoom.ph")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mt-notes">{t("teacher.meetings.field.notes")}</Label>
                <Textarea
                  id="mt-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t("teacher.meetings.field.notes.ph")}
                />
              </div>

              <div className="rounded-md border border-border/60 bg-surface/40 p-3 text-xs text-muted-foreground">
                {t("teacher.meetings.will_notify", { n: rosterCount })}
              </div>

              <Button type="submit" className="w-full gap-2">
                <Send className="h-4 w-4" />
                {t("teacher.meetings.submit")}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-display">
                <CalendarClock className="h-5 w-5 text-primary" />
                {t("teacher.meetings.upcoming")}
              </CardTitle>
              <CardDescription>
                {t("teacher.meetings.upcoming.count", { n: upcoming.length })}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcoming.length === 0 ? (
                <p className="rounded-md border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground">
                  {t("teacher.meetings.empty")}
                </p>
              ) : (
                upcoming.map((m, i) => (
                  <MeetingRow key={m.id} m={m} i={i} localeTag={localeTag} onEdit={setEditing} />
                ))
              )}
            </CardContent>
          </Card>

          {past.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="font-display text-base text-muted-foreground">
                  {t("teacher.meetings.past")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {past.slice(0, 6).map((m, i) => (
                  <MeetingRow key={m.id} m={m} i={i} localeTag={localeTag} onEdit={setEditing} past />
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <EditMeetingDialog
        meeting={editing}
        onClose={() => setEditing(null)}
        localeTag={localeTag}
      />
    </div>
  );
}

function MeetingRow({
  m,
  i,
  localeTag,
  past,
  onEdit,
}: {
  m: ZoomMeeting;
  i: number;
  localeTag: string;
  past?: boolean;
  onEdit: (m: ZoomMeeting) => void;
}) {
  const { t } = useI18n();
  const [showHistory, setShowHistory] = useState(false);
  const date = new Date(m.startsAt);
  const when = date.toLocaleString(localeTag, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const revisions = m.revisions ?? [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.04 }}
      className="flex flex-wrap items-start gap-3 rounded-lg border border-border/60 bg-surface/40 p-4"
    >
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary">
        <Video className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-display text-base font-semibold">{m.title}</p>
          <Badge variant="outline" className="text-[10px]">
            {m.className}
          </Badge>
          {revisions.length > 0 && (
            <Badge variant="secondary" className="text-[10px]">
              {t("teacher.meetings.history.edits", { n: revisions.length })}
            </Badge>
          )}
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {when} · {m.durationMin} {t("teacher.meetings.min")}
        </p>
        {m.notes && <p className="mt-2 text-sm text-muted-foreground">{m.notes}</p>}
        <p dir="ltr" className="mt-2 truncate font-mono text-xs text-primary">
          {m.zoomUrl}
        </p>

        {!past && (
          <div className="mt-3 flex items-center gap-2">
            <Switch
              id={`hist-pub-${m.id}`}
              checked={m.historyPublic ?? false}
              onCheckedChange={(v) => {
                setMeetingHistoryPublic(m.id, v);
                toast.success(
                  v
                    ? t("teacher.meetings.history.public.on")
                    : t("teacher.meetings.history.public.off"),
                );
              }}
            />
            <Label htmlFor={`hist-pub-${m.id}`} className="text-xs text-muted-foreground">
              {t("teacher.meetings.history.public.label")}
            </Label>
          </div>
        )}

        {revisions.length > 0 && (
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <History className="h-3.5 w-3.5" />
              {showHistory ? t("teacher.meetings.history.hide") : t("teacher.meetings.history.show")}
            </button>
            {showHistory && (
              <ol className="mt-2 space-y-2 border-l border-border/60 pl-3">
                {revisions.map((rev) => (
                  <li key={rev.id} className="text-xs">
                    <p className="text-muted-foreground">
                      {new Date(rev.ts).toLocaleString(localeTag, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {rev.editedByEmail ? ` · ${rev.editedByEmail}` : ""}
                    </p>
                    <ul className="mt-1 space-y-0.5">
                      {rev.changes.map((c, idx) => (
                        <li key={idx} className="text-foreground/80">
                          <span className="font-medium">
                            {t(`teacher.meetings.history.field.${c.field}`)}:
                          </span>{" "}
                          <span className="text-muted-foreground line-through">{c.from || "—"}</span>
                          {" → "}
                          <span>{c.to || "—"}</span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button
          size="icon"
          variant="ghost"
          aria-label={t("teacher.meetings.action.copy")}
          onClick={() => {
            void navigator.clipboard.writeText(m.zoomUrl);
            toast.success(t("teacher.meetings.action.copied"));
          }}
        >
          <Copy className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="ghost" asChild aria-label={t("teacher.meetings.action.open")}>
          <a href={m.zoomUrl} target="_blank" rel="noreferrer">
            <ExternalLink className="h-4 w-4" />
          </a>
        </Button>
        {!past && (
          <>
            <Button
              size="icon"
              variant="ghost"
              aria-label={t("teacher.meetings.action.edit")}
              onClick={() => onEdit(m)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label={t("teacher.meetings.action.delete")}
              onClick={() => {
                if (window.confirm(t("teacher.meetings.confirm.delete"))) {
                  deleteMeeting(m.id);
                  toast.success(t("teacher.meetings.deleted"));
                }
              }}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </>
        )}
      </div>
    </motion.div>
  );
}


function EditMeetingDialog({
  meeting,
  onClose,
  localeTag: _localeTag,
}: {
  meeting: ZoomMeeting | null;
  onClose: () => void;
  localeTag: string;
}) {
  const { t } = useI18n();
  const { user } = useAuth();
  const [className, setClassName] = useState("");
  const [title, setTitle] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [durationMin, setDurationMin] = useState(60);
  const [zoomUrl, setZoomUrl] = useState("");
  const [notes, setNotes] = useState("");

  const open = meeting !== null;

  // Sync form when a new meeting is chosen for editing
  useEffect(() => {
    if (meeting) {
      setClassName(meeting.className);
      setTitle(meeting.title);
      // datetime-local expects local ISO without the trailing Z
      const d = new Date(meeting.startsAt);
      const pad = (n: number) => String(n).padStart(2, "0");
      const local = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
      setStartsAt(local);
      setDurationMin(meeting.durationMin);
      setZoomUrl(meeting.zoomUrl);
      setNotes(meeting.notes ?? "");
    }
  }, [meeting]);

  const rosterCount = STUDENTS.filter((s) => s.className === className).length;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!meeting) return;
    if (!title.trim() || !startsAt || !className || !zoomUrl.trim()) {
      toast.error(t("teacher.meetings.err.required"));
      return;
    }
    if (!isZoomUrl(zoomUrl)) {
      toast.error(t("teacher.meetings.err.zoom"));
      return;
    }
    const updated = updateMeeting(
      meeting.id,
      {
        title: title.trim(),
        className,
        startsAt: new Date(startsAt).toISOString(),
        durationMin: Number(durationMin) || 60,
        zoomUrl: zoomUrl.trim(),
        notes: notes.trim() || undefined,
      },
      user?.email,
    );
    if (updated) {
      toast.success(
        t("teacher.meetings.updated", { title: updated.title, n: rosterCount }),
        { description: t("teacher.meetings.toast.desc") },
      );
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">
            {t("teacher.meetings.edit.title")}
          </DialogTitle>
          <DialogDescription>{t("teacher.meetings.edit.desc")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label>{t("teacher.meetings.field.class")}</Label>
            <Select value={className} onValueChange={setClassName}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CLASSES.map((c) => (
                  <SelectItem key={c.id} value={c.name}>
                    {c.name} ({c.studentCount})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-title">{t("teacher.meetings.field.title")}</Label>
            <Input
              id="edit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="edit-when">{t("teacher.meetings.field.when")}</Label>
              <Input
                id="edit-when"
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-dur">{t("teacher.meetings.field.duration")}</Label>
              <Input
                id="edit-dur"
                type="number"
                min={15}
                max={240}
                step={15}
                value={durationMin}
                onChange={(e) => setDurationMin(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-url">{t("teacher.meetings.field.zoom")}</Label>
            <Input
              id="edit-url"
              type="url"
              value={zoomUrl}
              onChange={(e) => setZoomUrl(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-notes">{t("teacher.meetings.field.notes")}</Label>
            <Textarea
              id="edit-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="rounded-md border border-border/60 bg-surface/40 p-3 text-xs text-muted-foreground">
            {t("teacher.meetings.will_notify", { n: rosterCount })}
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              {t("teacher.meetings.edit.cancel")}
            </Button>
            <Button type="submit" className="gap-2">
              <Send className="h-4 w-4" />
              {t("teacher.meetings.edit.submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
