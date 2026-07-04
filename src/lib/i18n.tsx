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

    // Overview / dashboard
    "overview.tag": "نظرة عامة",
    "overview.welcome": "مرحبا بيك من جديد، {name}",
    "overview.subtitle": "عندك سلسلة 7 أيام. كمّل الزخم بجلسة 15 دقيقة.",
    "overview.stat.streak": "السلسلة الحالية",
    "overview.stat.streak.suffix": "أيام",
    "overview.stat.xp": "مجموع XP",
    "overview.stat.weekly": "XP الأسبوعي",
    "overview.stat.lessons": "دروس مكمّلة",
    "overview.pickup": "كمّل من فين وقفت",
    "overview.continue": "كمّل الدرس",
    "overview.ask_tutor": "اسأل التيوتور",
    "overview.week": "هالجمعة",
    "overview.week.desc": "XP الي ربحتو كل نهار",
    "overview.mastery.title": "إتقان المواضيع",
    "overview.mastery.desc": "فين إنت قوي، و فين لازمك تركّز.",
    "overview.daily.title": "تمرين يومي",
    "overview.daily.desc": "5 تمارين مكيّفة مع مستواك. لل 100 XP.",
    "overview.daily.start": "أبدا سلسلة التمارين",

    // Lessons page
    "lessons.tag": "الدروس",
    "lessons.title": "دروس موجّهة",
    "lessons.subtitle": "كل درس مشوار قصير سقراطي — تتعلّم بالإجابة موش بالمشاهدة.",
    "lessons.filter.all": "الكل",
    "lessons.status.complete": "مكمّل",
    "lessons.status.progress": "قاعد",
    "lessons.status.notstarted": "ما بدا شي",
    "lessons.action.review": "راجع",
    "lessons.action.continue": "كمّل",
    "lessons.action.start": "أبدا",
    "lessons.opening": "قاعد نحلّ \"{title}\" — يجي قريب",

    // Topics
    "topic.Algebra": "الجبر",
    "topic.Geometry": "الهندسة",
    "topic.Calculus": "التحليل",
    "topic.Probability": "الاحتمالات",
    "topic.min": "د",

    // Progress page
    "progress.tag": "التقدّم",
    "progress.title": "مشوارك",
    "progress.subtitle": "تابع XP، الإتقان، و الإنجازات.",
    "progress.level.tag": "المستوى الحالي",
    "progress.level.name": "محلّل مبتدئ",
    "progress.level.to": "{n} XP للمستوى {lvl}",
    "progress.weekly.title": "النشاط الأسبوعي",
    "progress.weekly.desc": "{xp} XP · {min} دقيقة هالجمعة",
    "progress.weekly.streak": "سلسلة 7 أيام",
    "progress.mastery.title": "إتقان المواضيع",
    "progress.mastery.desc": "عمق المهارة حسب الموضوع.",
    "progress.ach.title": "الإنجازات",
    "progress.ach.desc": "{earned} من {total} مفتوحة",
    "progress.ach.earned": "مربوح",
    "progress.ach.locked": "مقفول",

    // Auth
    "auth.brand": "MathGenius AI",
    "auth.signin.title": "مرحبا بيك من جديد",
    "auth.signin.subtitle": "كمّل سلسلتك من فين وقفت.",
    "auth.signin.new": "جديد هنا؟",
    "auth.signin.create": "أنشئ كومبت",
    "auth.signin.or": "ولّا ادخل بالإيميل",
    "auth.email": "الإيميل",
    "auth.password": "الباسوورد",
    "auth.forgot": "نسيت؟",
    "auth.signin.submit": "دخول",
    "auth.signin.failed": "فشل الدخول",
    "auth.welcome_back": "مرحبا بيك، {name}",

    "auth.signup.title": "انضم لـ MathGenius AI",
    "auth.signup.subtitle": "اختر التجربة الي تناسبك.",
    "auth.signup.have": "عندك كومبت؟",
    "auth.signup.signin": "دخول",
    "auth.signup.role.student": "تلميذ",
    "auth.signup.role.student.desc": "تمارين مكيّفة، اربح XP، و شات مع التيوتور.",
    "auth.signup.role.teacher": "أستاذ",
    "auth.signup.role.teacher.desc": "أنشئ أقسام، أعطي دروس، و تابع التقدّم.",
    "auth.signup.continue": "كمّل",
    "auth.signup.change": "بدّل",
    "auth.signup.title.student": "أنشئ كومبت تلميذ",
    "auth.signup.title.teacher": "أنشئ كومبت أستاذ",
    "auth.signup.subtitle2": "شوية معلومات و تولّي جاهز.",
    "auth.signup.or": "ولّا سجّل بالإيميل",
    "auth.signup.name": "الاسم المعروض",
    "auth.signup.name.student": "أحمد ب.",
    "auth.signup.name.teacher": "أ. ليلى بن علي",
    "auth.signup.pw_hint": "على الأقل 6 حروف",
    "auth.signup.submit": "أنشئ الكومبت",
    "auth.signup.welcome": "مرحبا، {name}",
    "auth.signup.failed": "فشل التسجيل",

    "auth.forgot.title": "نسيت الباسوورد؟",
    "auth.forgot.subtitle": "باش نبعثولك لينك مأمّن باش تبدّل الباسوورد.",
    "auth.forgot.remember": "تفكّرتها؟",
    "auth.forgot.back": "ارجع للدخول",
    "auth.forgot.submit": "ابعث اللينك",
    "auth.forgot.sent": "شوف الإيميل متاعك للينك.",
    "auth.forgot.sentmsg": "إذا {email} موجود عندنا، اللينك ماشي. يخلص بعد 30 دقيقة.",
    "auth.forgot.demo": "افتح صفحة التبديل (demo)",

    "auth.reset.title": "بدّل الباسوورد",
    "auth.reset.subtitle": "اختر باسوورد قوي تتفكّرو.",
    "auth.reset.changed": "بدّلت رأيك؟",
    "auth.reset.back": "ارجع للدخول",
    "auth.reset.verified": "اللينك محقّق. تنجّم تبدّل الباسوورد بأمان.",
    "auth.reset.new": "باسوورد جديد",
    "auth.reset.new_hint": "على الأقل 8 حروف",
    "auth.reset.confirm": "أكّد الباسوورد",
    "auth.reset.confirm_hint": "أعد الباسوورد",
    "auth.reset.submit": "بدّل الباسوورد",
    "auth.reset.strength": "القوة",
    "auth.reset.s0": "قصير برشا",
    "auth.reset.s1": "ضعيف",
    "auth.reset.s2": "مقبول",
    "auth.reset.s3": "مليح",
    "auth.reset.s4": "قوي",
    "auth.reset.s5": "ممتاز",
    "auth.reset.min8": "استعمل على الأقل 8 حروف",
    "auth.reset.nomatch": "الباسوورد ما يتناسبش",
    "auth.reset.done": "الباسوورد تبدّل. ادخل من جديد.",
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
