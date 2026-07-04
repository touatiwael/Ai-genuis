import { Languages, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeSwitch } from "@/components/theme-switch";
import { LANGUAGES, useI18n, type Lang } from "@/lib/i18n";


export function LanguageToggle() {
  const { lang, setLang, t } = useI18n();
  const current = LANGUAGES.find((l) => l.code === lang)!;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2" aria-label={t("lang.label")}>
          <Languages className="h-4 w-4" />
          <span className="text-xs font-medium uppercase">{current.code}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuLabel>{t("lang.label")}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {LANGUAGES.map((l) => (
          <DropdownMenuItem
            key={l.code}
            onClick={() => setLang(l.code as Lang)}
            className="flex items-center justify-between gap-4"
          >
            <span>
              <span className="mr-2 text-xs uppercase text-muted-foreground">{l.code}</span>
              {l.native}
            </span>
            {l.code === lang && <Check className="h-3.5 w-3.5 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function PrefsToggle() {
  return (
    <div className="flex items-center gap-1">
      <LanguageToggle />
      <div className="w-[58px] origin-left overflow-visible sm:w-[70px] md:w-[96px] lg:w-[128px]">
        <div className="origin-left scale-[0.45] sm:scale-[0.55] md:scale-[0.75] lg:scale-100">
          <ThemeSwitch />
        </div>
      </div>
    </div>
  );
}
