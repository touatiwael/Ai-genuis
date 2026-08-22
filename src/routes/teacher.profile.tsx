import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  readProfile,
  writeProfile,
  type InstitutionType,
  type Gender,
} from "@/lib/student-profile";

export const Route = createFileRoute("/teacher/profile")({
  head: () => ({ meta: [{ title: "MathGenius AI — Profil" }] }),
  component: TeacherProfilePage,
});

function TeacherProfilePage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const initial = readProfile();
  const [avatar, setAvatar] = useState<string | null>(initial.avatarDataUrl);
  const [institutionType, setInstitutionType] = useState<InstitutionType>(initial.institutionType);
  const [institutionName, setInstitutionName] = useState(initial.institutionName);
  const [className, setClassName] = useState(initial.className);
  const [age, setAge] = useState<string>(initial.age ? String(initial.age) : "");
  const [gender, setGender] = useState<Gender | "">(initial.gender ?? "");
  const fileRef = useRef<HTMLInputElement>(null);

  const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(String(reader.result));
    reader.readAsDataURL(file);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    writeProfile({
      avatarDataUrl: avatar,
      institutionType,
      institutionName,
      className,
      age: age ? Number(age) : null,
      gender: gender || null,
    });
    toast.success(t("profile.saved"));
  };

  const initials = (user?.displayName ?? "T").slice(0, 2).toUpperCase();
  const showClass = institutionType !== "university";

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">{t("profile.title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("profile.subtitle")}</p>
      </div>

      <form onSubmit={save}>
        <Card>
          <CardHeader>
            <CardTitle>{t("profile.picture")}</CardTitle>
            <CardDescription>{user?.email}</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <Avatar className="h-20 w-20 ring-2 ring-primary/30">
              {avatar ? <AvatarImage src={avatar} alt={t("profile.picture.alt")} /> : null}
              <AvatarFallback className="bg-primary/15 text-primary text-xl">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-wrap gap-2">
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPickFile} />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileRef.current?.click()}
              >
                {avatar ? t("profile.picture.change") : t("profile.picture.add")}
              </Button>
              {avatar && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setAvatar(null)}
                  className="text-destructive"
                >
                  {t("profile.picture.remove")}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="mt-4">
          <CardHeader>
            <CardTitle>{t("profile.institution.type")}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label>{t("profile.institution.type")}</Label>
              <Select
                value={institutionType}
                onValueChange={(v) => setInstitutionType(v as InstitutionType)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="school">{t("profile.institution.school")}</SelectItem>
                  <SelectItem value="college">{t("profile.institution.college")}</SelectItem>
                  <SelectItem value="university">{t("profile.institution.university")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="inst-name">{t("profile.institution.name")}</Label>
              <Input
                id="inst-name"
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
              />
            </div>

            {showClass && (
              <div className="grid gap-2">
                <Label htmlFor="class">{t("profile.class")}</Label>
                <Input
                  id="class"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                />
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="age">{t("profile.age")}</Label>
              <Input
                id="age"
                type="number"
                min={5}
                max={100}
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label>{t("profile.gender")}</Label>
              <RadioGroup
                value={gender}
                onValueChange={(v) => setGender(v as Gender)}
                className="flex gap-6"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem id="g-m" value="male" />
                  <Label htmlFor="g-m" className="font-normal">
                    {t("profile.gender.male")}
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem id="g-f" value="female" />
                  <Label htmlFor="g-f" className="font-normal">
                    {t("profile.gender.female")}
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-end">
          <Button type="submit" size="lg">
            {t("profile.save")}
          </Button>
        </div>
      </form>
    </div>
  );
}
