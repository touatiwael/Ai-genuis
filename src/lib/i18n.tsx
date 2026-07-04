import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "fr" | "tn";

export const LANGUAGES: { code: Lang; label: string; native: string; dir: "ltr" | "rtl" }[] = [
  { code: "tn", label: "Tunisian", native: "تونسي", dir: "rtl" },
  { code: "fr", label: "French", native: "Français", dir: "ltr" },
];

type Dict = Record<string, string>;

const dictionaries: Record<Lang, Dict> = {
  fr: {
    // Nav / general
    "nav.signin": "Se connecter",
    "nav.getStarted": "Commencer",
    "theme.light": "Mode clair",
    "theme.dark": "Mode sombre",
    "lang.label": "Langue",

    // Landing
    "hero.badge": "IA socratique pour les élèves",
    "hero.title1": "Maîtrise les maths comme",
    "hero.title2": "un mathématicien.",
    "hero.subtitle": "Une plateforme dédiée aux élèves : un tuteur IA socratique, des séries adaptatives, et un tableau de bord clair pour progresser jour après jour.",
    "hero.students_only": "Réservé aux élèves",
    "hero.cta.primary": "Commencer gratuitement",
    "hero.cta.secondary": "J'ai déjà un compte",

    // Sidebar
    "sidebar.learn": "Apprendre",
    "sidebar.overview": "Vue d'ensemble",
    "sidebar.lessons": "Leçons",
    "sidebar.practice": "Entraînement",
    "sidebar.tutor": "Tuteur IA",
    "sidebar.progress": "Progression",

    // Header user menu
    "user.profile": "Profil",
    "user.settings": "Paramètres",
    "user.signout": "Déconnexion",
    "user.streak": "série de {n} jours",
    "user.xp": "{n} XP",

    // Profile page
    "profile.title": "Mon profil",
    "profile.subtitle": "Gère tes informations personnelles.",
    "profile.picture": "Photo de profil",
    "profile.picture.add": "Ajouter une photo",
    "profile.picture.change": "Changer",
    "profile.picture.remove": "Retirer",
    "profile.institution.type": "Type d'établissement",
    "profile.institution.school": "École",
    "profile.institution.college": "Collège",
    "profile.institution.university": "Université",
    "profile.institution.name": "Nom de l'établissement",
    "profile.class": "Classe / Filière",
    "profile.age": "Âge",
    "profile.gender": "Genre",
    "profile.gender.male": "Homme",
    "profile.gender.female": "Femme",
    "profile.save": "Enregistrer",
    "profile.saved": "Profil enregistré.",

    // Settings page
    "settings.title": "Paramètres",
    "settings.subtitle": "Sécurité et préférences du compte.",
    "settings.password": "Mot de passe",
    "settings.password.current": "Mot de passe actuel",
    "settings.password.new": "Nouveau mot de passe",
    "settings.password.confirm": "Confirmer le nouveau mot de passe",
    "settings.password.update": "Mettre à jour le mot de passe",
    "settings.email": "Adresse e-mail",
    "settings.email.new": "Nouvelle adresse e-mail",
    "settings.email.update": "Mettre à jour l'e-mail",
    "settings.report": "Envoyer un signalement",
    "settings.report.subject": "Sujet",
    "settings.report.message": "Décris le problème…",
    "settings.report.send": "Envoyer",
    "settings.report.sent": "Signalement envoyé, merci.",
    "settings.signout": "Déconnexion",

    // Practice
    "practice.title": "Entraînement",
    "practice.subtitle": "Une question adaptée à ton niveau, générée à la demande.",
    "practice.start": "Commencer maintenant",
    "practice.next": "Question suivante",
    "practice.difficulty": "Difficulté",
    "practice.xp": "XP",
    "practice.correct": "Bonne réponse !",
    "practice.wrong": "Ce n'est pas ça.",
    "practice.xp_gain": "+{n} XP",
    "practice.xp_loss": "-{n} XP",
    "practice.loading": "Génération de la question…",
    "practice.error": "Impossible de générer la question. Réessaye.",

    // Tutor
    "tutor.title": "Tuteur IA",
    "tutor.subtitle": "Un guide socratique pour t'aider à trouver la réponse.",
    "tutor.new": "Nouvelle discussion",
    "tutor.history": "Historique",
    "tutor.empty_history": "Aucune discussion pour l'instant.",
    "tutor.placeholder": "Pose une question, colle un problème…",
    "tutor.send": "Envoyer",
    "tutor.thinking": "Réflexion…",
    "tutor.delete": "Supprimer",
  },
  tn: {
    // Nav / general
    "nav.signin": "دخول",
    "nav.getStarted": "أبدا",
    "theme.light": "وضع فاتح",
    "theme.dark": "وضع مظلم",
    "lang.label": "اللغة",

    // Landing
    "hero.badge": "ذكاء اصطناعي سقراطي مخصّص للتلامذة",
    "hero.title1": "تعلّم الرياضيات كيما",
    "hero.title2": "الرياضياتي.",
    "hero.subtitle": "منصّة مخصّصة للتلامذة برك: تيوتور بالذكاء الاصطناعي، تمارين مكيّفة مع مستواك، و تابلو باش تتبّع تقدّمك.",
    "hero.students_only": "مخصّصة للتلامذة برك",
    "hero.cta.primary": "أبدا تتعلم بلاش",
    "hero.cta.secondary": "عندي كومبت",

    // Sidebar
    "sidebar.learn": "تعلّم",
    "sidebar.overview": "نظرة عامة",
    "sidebar.lessons": "الدروس",
    "sidebar.practice": "التمارين",
    "sidebar.tutor": "التيوتور",
    "sidebar.progress": "التقدّم",

    // Header user menu
    "user.profile": "البروفيل",
    "user.settings": "الإعدادات",
    "user.signout": "خروج",
    "user.streak": "سلسلة {n} أيام",
    "user.xp": "{n} XP",

    // Profile page
    "profile.title": "البروفيل متاعي",
    "profile.subtitle": "بدّل معلوماتك الشخصية.",
    "profile.picture": "الصورة الشخصية",
    "profile.picture.add": "زيد صورة",
    "profile.picture.change": "بدّل",
    "profile.picture.remove": "نحّي",
    "profile.institution.type": "نوع المؤسسة",
    "profile.institution.school": "مدرسة",
    "profile.institution.college": "معهد",
    "profile.institution.university": "جامعة",
    "profile.institution.name": "اسم المؤسسة",
    "profile.class": "القسم / الشعبة",
    "profile.age": "العمر",
    "profile.gender": "الجنس",
    "profile.gender.male": "ذكر",
    "profile.gender.female": "أنثى",
    "profile.save": "سجّل",
    "profile.saved": "تم تسجيل البروفيل.",

    // Settings page
    "settings.title": "الإعدادات",
    "settings.subtitle": "الأمان و تفضيلات الكومبت.",
    "settings.password": "الباسوورد",
    "settings.password.current": "الباسوورد الحالي",
    "settings.password.new": "باسوورد جديد",
    "settings.password.confirm": "أكّد الباسوورد الجديد",
    "settings.password.update": "بدّل الباسوورد",
    "settings.email": "الإيميل",
    "settings.email.new": "إيميل جديد",
    "settings.email.update": "بدّل الإيميل",
    "settings.report": "ابعث تقرير",
    "settings.report.subject": "الموضوع",
    "settings.report.message": "أشرح المشكل…",
    "settings.report.send": "ابعث",
    "settings.report.sent": "تم إرسال التقرير، شكرا.",
    "settings.signout": "خروج",

    // Practice
    "practice.title": "التمارين",
    "practice.subtitle": "سؤال مكيّف مع مستواك، يتولّد ساعة ما تحبّ.",
    "practice.start": "أبدا التدرّب توّا",
    "practice.next": "السؤال الموالي",
    "practice.difficulty": "الصعوبة",
    "practice.xp": "XP",
    "practice.correct": "برافو، إجابة صحيحة!",
    "practice.wrong": "موش هاذي الإجابة.",
    "practice.xp_gain": "+{n} XP",
    "practice.xp_loss": "-{n} XP",
    "practice.loading": "قاعد نجيب السؤال…",
    "practice.error": "ما نجّمناش نجيبو السؤال. عاود.",

    // Tutor
    "tutor.title": "التيوتور",
    "tutor.subtitle": "مرشد سقراطي يعاونك تلقى الحل بروحك.",
    "tutor.new": "محادثة جديدة",
    "tutor.history": "الأرشيف",
    "tutor.empty_history": "ما فماش محادثات كيف كيف.",
    "tutor.placeholder": "أسأل سؤال، الصق تمرين…",
    "tutor.send": "ابعث",
    "tutor.thinking": "قاعد نفكّر…",
    "tutor.delete": "امسح",
  },
};

// Rotating variants for the highlighted hero word.
export const HERO_TITLE2_VARIANTS: Record<Lang, string[]> = {
  fr: ["un mathématicien.", "un génie.", "un chercheur.", "un prodige.", "un savant."],
  tn: ["الرياضياتي.", "العبقري.", "الباحث.", "النابغة.", "العالم."],
};

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  dir: "ltr" | "rtl";
};

const I18nContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "mg_lang";
const DEFAULT_LANG: Lang = "tn";

function format(str: string, vars?: Record<string, string | number>) {
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
}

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
    try { localStorage.setItem(STORAGE_KEY, l); } catch { /* noop */ }
  };

  const value = useMemo<Ctx>(() => {
    const entry = LANGUAGES.find((x) => x.code === lang)!;
    return {
      lang,
      setLang,
      dir: entry.dir,
      t: (key, vars) => format(dictionaries[lang][key] ?? dictionaries[DEFAULT_LANG][key] ?? key, vars),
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
