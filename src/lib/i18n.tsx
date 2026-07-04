import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "fr" | "tn";

export const LANGUAGES: { code: Lang; label: string; native: string; dir: "ltr" | "rtl" }[] = [
  { code: "tn", label: "Tunisian", native: "تونسي", dir: "rtl" },
  { code: "fr", label: "French", native: "Français", dir: "ltr" },
];

type Dict = Record<string, string>;

const dictionaries: Record<Lang, Dict> = {
  fr: {
    "nav.how": "Comment ça marche",
    "nav.analytics": "Analytique",
    "nav.voices": "Témoignages",
    "nav.signin": "Se connecter",
    "nav.getStarted": "Commencer",
    "hero.badge": "IA socratique, conçue pour les maths",
    "hero.title1": "Maîtrise les maths comme",
    "hero.title2": "un mathématicien.",
    "hero.subtitle": "MathGenius AI guide les élèves vers la réponse au lieu de la donner. LaTeX en direct, séries gamifiées et analytique de classe — dans un tableau de bord unique.",
    "hero.cta.primary": "Commencer gratuitement",
    "hero.cta.secondary": "J'ai déjà un compte",
    "theme.light": "Mode clair",
    "theme.dark": "Mode sombre",
    "lang.label": "Langue",
  },
  tn: {
    "nav.how": "كيفاش يخدم",
    "nav.analytics": "التحليلات",
    "nav.voices": "آراء",
    "nav.signin": "دخول",
    "nav.getStarted": "أبدا",
    "hero.badge": "ذكاء اصطناعي سقراطي للرياضيات",
    "hero.title1": "تعلم الرياضيات كيما",
    "hero.title2": "الرياضياتي.",
    "hero.subtitle": "MathGenius AI يعاون التلامذة باش يوصلو للحل بروحهم. LaTeX مباشر، تحديات وسلاسل، وتحليل للقسم الكل — في تابلو واحد.",
    "hero.cta.primary": "أبدا تتعلم بلاش",
    "hero.cta.secondary": "عندي كومبت",
    "theme.light": "وضع فاتح",
    "theme.dark": "وضع مظلم",
    "lang.label": "اللغة",
  },
};

// Rotating variants for the highlighted hero word. Same context, same language.
export const HERO_TITLE2_VARIANTS: Record<Lang, string[]> = {
  fr: ["un mathématicien.", "un génie.", "un chercheur.", "un prodige.", "un savant."],
  tn: ["الرياضياتي.", "العبقري.", "الباحث.", "النابغة.", "العالم."],
};

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  dir: "ltr" | "rtl";
};

const I18nContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "mg_lang";
const DEFAULT_LANG: Lang = "tn";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  useEffect(() => {
    const stored = (typeof localStorage !== "undefined" && (localStorage.getItem(STORAGE_KEY) as Lang | null)) || null;
    applyLang(stored && dictionaries[stored] ? stored : DEFAULT_LANG, setLangState);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const entry = LANGUAGES.find((x) => x.code === lang)!;
    document.documentElement.lang = lang;
    document.documentElement.dir = entry.dir;
  }, [lang]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      const next = e.newValue as Lang;
      if (dictionaries[next] && next !== lang) applyLang(next, setLangState);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [lang]);

  const setLang = (l: Lang) => {
    applyLang(l, setLangState);
    try { localStorage.setItem(STORAGE_KEY, l); } catch {}
  };

  const value = useMemo<Ctx>(() => {
    const entry = LANGUAGES.find((x) => x.code === lang)!;
    return {
      lang,
      setLang,
      dir: entry.dir,
      t: (key: string) => dictionaries[lang][key] ?? dictionaries[DEFAULT_LANG][key] ?? key,
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

function applyLang(l: Lang, set: (l: Lang) => void) {
  set(l);
  if (typeof document !== "undefined") {
    const entry = LANGUAGES.find((x) => x.code === l)!;
    document.documentElement.lang = l;
    document.documentElement.dir = entry.dir;
  }
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within LanguageProvider");
  return ctx;
}
