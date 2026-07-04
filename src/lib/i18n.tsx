import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "fr" | "ar" | "tn";

export const LANGUAGES: { code: Lang; label: string; native: string; dir: "ltr" | "rtl" }[] = [
  { code: "en", label: "English", native: "English", dir: "ltr" },
  { code: "fr", label: "French", native: "Français", dir: "ltr" },
  { code: "ar", label: "Arabic", native: "العربية", dir: "rtl" },
  { code: "tn", label: "Tunisian", native: "تونسي", dir: "rtl" },
];

type Dict = Record<string, string>;

const dictionaries: Record<Lang, Dict> = {
  en: {
    "nav.how": "How it works",
    "nav.analytics": "Analytics",
    "nav.voices": "Voices",
    "nav.signin": "Sign in",
    "nav.getStarted": "Get started",
    "hero.badge": "Socratic AI, built for math",
    "hero.title1": "Master math like a",
    "hero.title2": "mathematician thinks.",
    "hero.subtitle": "MathGenius AI guides students to the answer instead of handing it over. Live LaTeX, gamified streaks, and classroom analytics — all under one deep-space dashboard.",
    "hero.cta.primary": "Start learning free",
    "hero.cta.secondary": "I already have an account",
    "theme.light": "Light mode",
    "theme.dark": "Dark mode",
    "lang.label": "Language",
  },
  fr: {
    "nav.how": "Comment ça marche",
    "nav.analytics": "Analytique",
    "nav.voices": "Témoignages",
    "nav.signin": "Se connecter",
    "nav.getStarted": "Commencer",
    "hero.badge": "IA socratique, conçue pour les maths",
    "hero.title1": "Maîtrise les maths comme un",
    "hero.title2": "mathématicien.",
    "hero.subtitle": "MathGenius AI guide les élèves vers la réponse au lieu de la donner. LaTeX en direct, séries gamifiées et analytique de classe — dans un tableau de bord unique.",
    "hero.cta.primary": "Commencer gratuitement",
    "hero.cta.secondary": "J'ai déjà un compte",
    "theme.light": "Mode clair",
    "theme.dark": "Mode sombre",
    "lang.label": "Langue",
  },
  ar: {
    "nav.how": "كيف يعمل",
    "nav.analytics": "التحليلات",
    "nav.voices": "الآراء",
    "nav.signin": "تسجيل الدخول",
    "nav.getStarted": "ابدأ الآن",
    "hero.badge": "ذكاء اصطناعي سقراطي مصمم للرياضيات",
    "hero.title1": "أتقن الرياضيات مثل",
    "hero.title2": "عالم رياضيات.",
    "hero.subtitle": "يوجه MathGenius AI الطلاب نحو الإجابة بدلاً من تقديمها. لاتيك مباشر، سلاسل تحفيزية، وتحليلات صفية — في لوحة تحكم واحدة.",
    "hero.cta.primary": "ابدأ التعلم مجاناً",
    "hero.cta.secondary": "لدي حساب بالفعل",
    "theme.light": "الوضع الفاتح",
    "theme.dark": "الوضع الداكن",
    "lang.label": "اللغة",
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

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  dir: "ltr" | "rtl";
};

const I18nContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "mg_lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("tn");

  // Restore saved preference on first mount (falls back to Tunisian).
  useEffect(() => {
    const stored = (typeof localStorage !== "undefined" && (localStorage.getItem(STORAGE_KEY) as Lang | null)) || null;
    applyLang(stored && dictionaries[stored] ? stored : "tn", setLangState);
  }, []);

  // Re-assert <html lang/dir> whenever the language changes — protects against
  // route-level shells (e.g. RootShell's static lang="en") overwriting it after
  // navigation, login, or role switches.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const entry = LANGUAGES.find((x) => x.code === lang)!;
    document.documentElement.lang = lang;
    document.documentElement.dir = entry.dir;
  }, [lang]);

  // Keep language in sync across tabs / sessions.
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
      t: (key: string) => dictionaries[lang][key] ?? dictionaries.en[key] ?? key,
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
