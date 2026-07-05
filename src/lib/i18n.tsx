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
    "settings.password.nomatch": "Les mots de passe ne correspondent pas",
    "profile.picture.alt": "Photo de profil",
    "teacher.header.new_assignment": "Nouveau devoir",
    "teacher.header.signout": "Déconnexion",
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
    "tutor.attach": "Joindre un fichier",
    "tutor.remove_file": "Retirer",
    "tutor.file_too_large": "Fichier trop lourd (max 10 Mo).",
    "tutor.files_attached": "{n} fichier(s) joint(s)",

    // Overview / dashboard
    "overview.tag": "Vue d'ensemble",
    "overview.welcome": "Bon retour, {name}",
    "overview.subtitle": "Tu es sur une série de 7 jours. Continue avec une session de 15 minutes.",
    "overview.stat.streak": "Série actuelle",
    "overview.stat.streak.suffix": "jours",
    "overview.stat.xp": "XP total",
    "overview.stat.weekly": "XP hebdo",
    "overview.stat.lessons": "Leçons terminées",
    "overview.pickup": "Reprends là où tu t'es arrêté",
    "overview.continue": "Continuer la leçon",
    "overview.ask_tutor": "Demander au tuteur IA",
    "overview.week": "Cette semaine",
    "overview.week.desc": "XP gagné par jour",
    "overview.mastery.title": "Maîtrise des sujets",
    "overview.mastery.desc": "Où tu brilles, et où te concentrer ensuite.",
    "overview.daily.title": "Entraînement quotidien",
    "overview.daily.desc": "5 problèmes adaptés à ton niveau. Jusqu'à 100 XP.",
    "overview.daily.start": "Démarrer la série",

    // Lessons page
    "lessons.tag": "Leçons",
    "lessons.title": "Leçons guidées",
    "lessons.subtitle": "Chaque leçon est une courte marche socratique — tu apprends en répondant, pas en regardant.",
    "lessons.filter.all": "Toutes",
    "lessons.status.complete": "Terminé",
    "lessons.status.progress": "En cours",
    "lessons.status.notstarted": "Pas commencé",
    "lessons.action.review": "Revoir",
    "lessons.action.continue": "Continuer",
    "lessons.action.start": "Démarrer",
    "lessons.opening": "Ouverture de \"{title}\" — bientôt disponible",

    // Topics
    "topic.Algebra": "Algèbre",
    "topic.Geometry": "Géométrie",
    "topic.Calculus": "Analyse",
    "topic.Probability": "Probabilités",
    "topic.min": "min",

    // Progress page
    "progress.tag": "Progression",
    "progress.title": "Ton parcours",
    "progress.subtitle": "Suis ton XP, ta maîtrise et tes accomplissements.",
    "progress.level.tag": "Niveau actuel",
    "progress.level.name": "Analyste apprenti",
    "progress.level.to": "{n} XP pour le niveau {lvl}",
    "progress.weekly.title": "Activité hebdomadaire",
    "progress.weekly.desc": "{xp} XP · {min} minutes cette semaine",
    "progress.weekly.streak": "Série de 7 jours",
    "progress.mastery.title": "Maîtrise des sujets",
    "progress.mastery.desc": "Profondeur de compétence par sujet.",
    "progress.ach.title": "Accomplissements",
    "progress.ach.desc": "{earned} sur {total} débloqués",
    "progress.ach.earned": "Obtenu",
    "progress.ach.locked": "Verrouillé",

    // Auth
    "auth.brand": "MathGenius AI",
    "auth.signin.title": "Bon retour",
    "auth.signin.subtitle": "Reprends ta série où tu l'as laissée.",
    "auth.signin.new": "Nouveau ici ?",
    "auth.signin.create": "Créer un compte",
    "auth.signin.or": "ou connecte-toi avec l'email",
    "auth.email": "Email",
    "auth.password": "Mot de passe",
    "auth.forgot": "Oublié ?",
    "auth.signin.submit": "Se connecter",
    "auth.signin.failed": "Échec de la connexion",
    "auth.welcome_back": "Bon retour, {name}",

    "auth.signup.title": "Rejoins MathGenius AI",
    "auth.signup.subtitle": "Choisis l'expérience qui te convient.",
    "auth.signup.have": "Déjà un compte ?",
    "auth.signup.signin": "Se connecter",
    "auth.signup.role.student": "Élève",
    "auth.signup.role.student.desc": "Exercices adaptatifs, gagne des XP, et discute avec le tuteur IA.",
    "auth.signup.role.teacher": "Enseignant",
    "auth.signup.role.teacher.desc": "Crée des classes, assigne des leçons, et suis les progrès.",
    "auth.signup.continue": "Continuer",
    "auth.signup.change": "Changer",
    "auth.signup.title.student": "Crée ton compte élève",
    "auth.signup.title.teacher": "Crée ton compte enseignant",
    "auth.signup.subtitle2": "Quelques infos pour te lancer.",
    "auth.signup.or": "ou inscris-toi avec l'email",
    "auth.signup.name": "Nom affiché",
    "auth.signup.name.student": "Aïcha B.",
    "auth.signup.name.teacher": "Mme Leïla Ben Ali",
    "auth.signup.pw_hint": "Au moins 6 caractères",
    "auth.signup.submit": "Créer le compte",
    "auth.signup.welcome": "Bienvenue, {name}",
    "auth.signup.failed": "Échec de l'inscription",

    "auth.forgot.title": "Mot de passe oublié ?",
    "auth.forgot.subtitle": "On t'envoie un lien sécurisé pour en choisir un nouveau.",
    "auth.forgot.remember": "Tu t'en souviens ?",
    "auth.forgot.back": "Retour à la connexion",
    "auth.forgot.submit": "Envoyer le lien",
    "auth.forgot.sent": "Vérifie ta boîte mail pour le lien.",
    "auth.forgot.sentmsg": "Si {email} est enregistré, un lien est en route. Il expire dans 30 minutes.",
    "auth.forgot.demo": "Ouvrir la page de réinitialisation (démo)",

    "auth.reset.title": "Choisir un nouveau mot de passe",
    "auth.reset.subtitle": "Choisis quelque chose de robuste dont tu te souviendras.",
    "auth.reset.changed": "Tu as changé d'avis ?",
    "auth.reset.back": "Retour à la connexion",
    "auth.reset.verified": "Lien vérifié. Tu peux définir un nouveau mot de passe en toute sécurité.",
    "auth.reset.new": "Nouveau mot de passe",
    "auth.reset.new_hint": "Au moins 8 caractères",
    "auth.reset.confirm": "Confirmer le mot de passe",
    "auth.reset.confirm_hint": "Ressaisis le mot de passe",
    "auth.reset.submit": "Mettre à jour",
    "auth.reset.strength": "Force",
    "auth.reset.s0": "Trop court",
    "auth.reset.s1": "Faible",
    "auth.reset.s2": "Correct",
    "auth.reset.s3": "Bon",
    "auth.reset.s4": "Fort",
    "auth.reset.s5": "Excellent",
    "auth.reset.min8": "Utilise au moins 8 caractères",
    "auth.reset.nomatch": "Les mots de passe ne correspondent pas",
    "auth.reset.done": "Mot de passe mis à jour. Connecte-toi.",

    // Teacher sidebar
    "teacher.brand.role": "Enseignant",
    "teacher.sidebar.group": "Enseigner",
    "teacher.sidebar.overview": "Vue d'ensemble",
    "teacher.sidebar.classes": "Classes",
    "teacher.sidebar.assignments": "Devoirs",
    "teacher.sidebar.meetings": "Zoom",
    "teacher.sidebar.analytics": "Analyses",
    "teacher.sidebar.footer.title": "{n} élèves actifs",
    "teacher.sidebar.footer.desc": "Répartis sur {n} classes cette semaine.",

    // Teacher overview
    "teacher.overview.tag": "Vue d'ensemble",
    "teacher.overview.hello": "Content de te revoir, {name}",
    "teacher.overview.subtitle": "{n} élèves nécessitent ton attention aujourd'hui. Le reste progresse bien.",
    "teacher.overview.stat.students": "Élèves",
    "teacher.overview.stat.students.suffix": "dans {n} classes",
    "teacher.overview.stat.mastery": "Maîtrise moyenne",
    "teacher.overview.stat.assignments": "Devoirs actifs",
    "teacher.overview.stat.assignments.suffix": "{n} à corriger",
    "teacher.overview.stat.streak": "Série de classe",
    "teacher.overview.stat.streak.suffix": "jours",
    "teacher.overview.health.title": "Santé des classes",
    "teacher.overview.health.desc": "Maîtrise moyenne par classe cette semaine.",
    "teacher.overview.view_all": "Voir tout",
    "teacher.overview.students": "élèves",
    "teacher.overview.risk.title": "Nécessite attention",
    "teacher.overview.risk.desc": "Inactifs ou faible maîtrise cette semaine.",
    "teacher.overview.recent.title": "Devoirs récents",
    "teacher.overview.recent.desc": "Les copies arrivent.",
    "teacher.overview.manage_all": "Gérer tout",
    "teacher.overview.submitted": "{a}/{b} rendus",

    // Teacher classes
    "teacher.classes.tag": "Classes",
    "teacher.classes.title": "Tes classes",
    "teacher.classes.subtitle": "Choisis une classe pour examiner l'effectif et la dynamique.",
    "teacher.classes.avg_mastery": "maîtrise moy.",
    "teacher.classes.section": "{n} élèves dans cette section",
    "teacher.classes.export": "Exporter la liste",
    "teacher.classes.export.toast": "Export de la liste bientôt disponible",
    "teacher.classes.empty": "Aucun élève dans le jeu de démo pour cette classe.",
    "teacher.classes.th.student": "Élève",
    "teacher.classes.th.mastery": "Maîtrise",
    "teacher.classes.th.streak": "Série",
    "teacher.classes.th.last": "Dernière activité",
    "teacher.classes.th.status": "Statut",
    "teacher.classes.status.risk": "À risque",
    "teacher.classes.status.ok": "En bonne voie",
    "teacher.classes.streak.suffix": "j",

    // Teacher assignments
    "teacher.assignments.tag": "Devoirs",
    "teacher.assignments.title": "Devoirs",
    "teacher.assignments.subtitle": "Brouillon, publication, correction — tout dans une seule file.",
    "teacher.assignments.new": "Nouveau devoir",
    "teacher.assignments.new.toast": "Composeur de devoir bientôt disponible",
    "teacher.assignments.filter.all": "Tous",
    "teacher.assignments.filter.active": "Actifs",
    "teacher.assignments.filter.grading": "À corriger",
    "teacher.assignments.filter.draft": "Brouillons",
    "teacher.assignments.filter.closed": "Clôturés",
    "teacher.assignments.due": "Échéance {d}",
    "teacher.assignments.avg": "Score moyen",
    "teacher.assignments.view": "Voir",
    "teacher.assignments.grade": "Corriger",
    "teacher.assignments.grade.toast": "File de correction bientôt disponible",
    "teacher.assignments.opening": "Ouverture de \"{title}\"",
    "teacher.assignments.more": "Plus",
    "teacher.assignments.status.draft": "Brouillon",
    "teacher.assignments.status.active": "Actif",
    "teacher.assignments.status.grading": "À corriger",
    "teacher.assignments.status.closed": "Clôturé",

    // Teacher analytics
    "teacher.analytics.tag": "Analyses",
    "teacher.analytics.title": "Analyses de classe",
    "teacher.analytics.subtitle": "Dynamique sur six semaines, lacunes et engagement.",
    "teacher.analytics.metric.students": "Total élèves",
    "teacher.analytics.metric.students.delta": "+6 ce trimestre",
    "teacher.analytics.metric.mastery": "Maîtrise moyenne",
    "teacher.analytics.metric.mastery.delta": "+9pp vs. S1",
    "teacher.analytics.metric.xp": "XP hebdo",
    "teacher.analytics.metric.xp.delta": "+18%",
    "teacher.analytics.metric.risk": "À risque",
    "teacher.analytics.metric.risk.delta": "-2 vs. semaine dernière",
    "teacher.analytics.trend.title": "Tendance de maîtrise",
    "teacher.analytics.trend.desc": "Moyenne glissante des classes sur les 6 dernières semaines.",
    "teacher.analytics.gaps.title": "Lacunes par thème",
    "teacher.analytics.gaps.desc": "Où concentrer la reprise.",
    "teacher.analytics.gaps.gap": "écart {n}%",
    "teacher.analytics.per.title": "Détail par classe",
    "teacher.analytics.per.desc": "Compare maîtrise, engagement et dynamique côte à côte.",
    "teacher.analytics.th.class": "Classe",
    "teacher.analytics.th.students": "Élèves",
    "teacher.analytics.th.mastery": "Maîtrise",
    "teacher.analytics.th.streaks": "Séries actives",
    "teacher.analytics.th.xp": "XP hebdo",
    "teacher.analytics.th.momentum": "Dynamique",
    "teacher.analytics.grade_label": "Niveau {g}",
    "teacher.analytics.momentum.strong": "Solide",
    "teacher.analytics.momentum.building": "En progrès",

    // Teacher meetings (Zoom)
    "teacher.meetings.tag": "Sessions en ligne",
    "teacher.meetings.title": "Planifier une session Zoom",
    "teacher.meetings.subtitle": "Programme un cours en ligne et notifie automatiquement la classe.",
    "teacher.meetings.form.title": "Nouvelle session",
    "teacher.meetings.form.desc": "Crée un lien Zoom et envoie-le à tous les élèves de la classe.",
    "teacher.meetings.field.class": "Classe",
    "teacher.meetings.field.title": "Titre de la session",
    "teacher.meetings.field.title.ph": "Ex. Révision Chapitre 5",
    "teacher.meetings.field.when": "Date & heure",
    "teacher.meetings.field.duration": "Durée (min)",
    "teacher.meetings.field.zoom": "Lien Zoom",
    "teacher.meetings.field.zoom.ph": "https://us02web.zoom.us/j/…",
    "teacher.meetings.field.notes": "Notes (facultatif)",
    "teacher.meetings.field.notes.ph": "Matériel à préparer, ordre du jour…",
    "teacher.meetings.will_notify": "Un e-mail et une notification seront envoyés à {n} élèves.",
    "teacher.meetings.submit": "Planifier & envoyer",
    "teacher.meetings.err.required": "Renseigne le titre, la date, la classe et le lien Zoom.",
    "teacher.meetings.err.zoom": "Le lien doit être une URL Zoom valide.",
    "teacher.meetings.toast.sent": "« {title} » envoyée à {n} élèves",
    "teacher.meetings.toast.desc": "Les invitations par e-mail sont en cours d'envoi.",
    "teacher.meetings.upcoming": "Sessions à venir",
    "teacher.meetings.upcoming.count": "{n} programmée(s)",
    "teacher.meetings.past": "Sessions passées",
    "teacher.meetings.empty": "Aucune session planifiée pour le moment.",
    "teacher.meetings.min": "min",
    "teacher.meetings.action.copy": "Copier le lien",
    "teacher.meetings.action.copied": "Lien copié",
    "teacher.meetings.action.open": "Ouvrir Zoom",
    "teacher.meetings.action.delete": "Supprimer",
    "teacher.meetings.action.edit": "Modifier",
    "teacher.meetings.edit.title": "Modifier la session",
    "teacher.meetings.edit.desc": "Mets à jour les détails. Les élèves recevront une nouvelle notification.",
    "teacher.meetings.edit.submit": "Enregistrer & renotifier",
    "teacher.meetings.edit.cancel": "Annuler",
    "teacher.meetings.updated": "« {title} » mise à jour — {n} élèves renotifiés",
    "teacher.meetings.confirm.delete": "Supprimer cette session et annuler la notification ?",
    "teacher.meetings.deleted": "Session supprimée",
    "teacher.meetings.history.show": "Voir l'historique des modifications",
    "teacher.meetings.history.hide": "Masquer l'historique",
    "teacher.meetings.history.edits": "{n} modification(s)",
    "teacher.meetings.history.field.title": "Titre",
    "teacher.meetings.history.field.className": "Classe",
    "teacher.meetings.history.field.startsAt": "Date & heure",
    "teacher.meetings.history.field.durationMin": "Durée (min)",
    "teacher.meetings.history.field.zoomUrl": "Lien Zoom",
    "teacher.meetings.history.field.notes": "Notes",

    // Student — upcoming Zoom
    "student.meetings.title": "Prochaines sessions Zoom",
    "student.meetings.desc": "Cours en ligne planifiés par tes enseignants.",
    "student.meetings.join": "Rejoindre",
    "student.meetings.min": "min",
    "student.meetings.empty": "Aucune session à venir.",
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
    "settings.password.nomatch": "الباسوورد ما يتناسبش",
    "profile.picture.alt": "الصورة الشخصية",
    "teacher.header.new_assignment": "فرض جديد",
    "teacher.header.signout": "خروج",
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
    "tutor.attach": "زيد فايل",
    "tutor.remove_file": "نحّي",
    "tutor.file_too_large": "الفايل كبير برشا (أقصى 10 ميغا).",
    "tutor.files_attached": "{n} فايل(ات) مرفقين",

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

    // Teacher sidebar
    "teacher.brand.role": "أستاذ",
    "teacher.sidebar.group": "علّم",
    "teacher.sidebar.overview": "نظرة عامة",
    "teacher.sidebar.classes": "الأقسام",
    "teacher.sidebar.assignments": "الفروض",
    "teacher.sidebar.meetings": "زووم",
    "teacher.sidebar.analytics": "التحليلات",
    "teacher.sidebar.footer.title": "{n} تلميذ نشيط",
    "teacher.sidebar.footer.desc": "موزّعين على {n} أقسام هالجمعة.",

    // Teacher overview
    "teacher.overview.tag": "نظرة عامة",
    "teacher.overview.hello": "مرحبا بيك من جديد، {name}",
    "teacher.overview.subtitle": "{n} تلامذة يحتاجو انتباهك اليوم. الباقي ماشي مليح.",
    "teacher.overview.stat.students": "التلامذة",
    "teacher.overview.stat.students.suffix": "في {n} أقسام",
    "teacher.overview.stat.mastery": "معدّل الإتقان",
    "teacher.overview.stat.assignments": "فروض نشيطة",
    "teacher.overview.stat.assignments.suffix": "{n} للتصحيح",
    "teacher.overview.stat.streak": "سلسلة القسم",
    "teacher.overview.stat.streak.suffix": "أيام",
    "teacher.overview.health.title": "صحة الأقسام",
    "teacher.overview.health.desc": "معدّل الإتقان لكل قسم هالجمعة.",
    "teacher.overview.view_all": "شوف الكل",
    "teacher.overview.students": "تلامذة",
    "teacher.overview.risk.title": "يحتاج انتباه",
    "teacher.overview.risk.desc": "غير نشطين ولّا إتقان ضعيف هالجمعة.",
    "teacher.overview.recent.title": "الفروض الأخيرة",
    "teacher.overview.recent.desc": "الأجوبة قاعدة توصل.",
    "teacher.overview.manage_all": "أدير الكل",
    "teacher.overview.submitted": "{a}/{b} مسلّمة",

    // Teacher classes
    "teacher.classes.tag": "الأقسام",
    "teacher.classes.title": "الأقسام متاعك",
    "teacher.classes.subtitle": "اختر قسم باش تشوف الحالة و الدينامكية.",
    "teacher.classes.avg_mastery": "معدّل الإتقان",
    "teacher.classes.section": "{n} تلامذة في القسم",
    "teacher.classes.export": "صدّر القائمة",
    "teacher.classes.export.toast": "تصدير القائمة يجي قريب",
    "teacher.classes.empty": "ما فماش تلامذة في العيّنة متاع هالقسم.",
    "teacher.classes.th.student": "التلميذ",
    "teacher.classes.th.mastery": "الإتقان",
    "teacher.classes.th.streak": "السلسلة",
    "teacher.classes.th.last": "آخر نشاط",
    "teacher.classes.th.status": "الحالة",
    "teacher.classes.status.risk": "في خطر",
    "teacher.classes.status.ok": "في الطريق الصحيح",
    "teacher.classes.streak.suffix": "ي",

    // Teacher assignments
    "teacher.assignments.tag": "الفروض",
    "teacher.assignments.title": "الفروض",
    "teacher.assignments.subtitle": "مسوّدة، نشر، و تصحيح — الكل في مكان واحد.",
    "teacher.assignments.new": "فرض جديد",
    "teacher.assignments.new.toast": "أداة إنشاء الفروض تجي قريب",
    "teacher.assignments.filter.all": "الكل",
    "teacher.assignments.filter.active": "نشيطة",
    "teacher.assignments.filter.grading": "للتصحيح",
    "teacher.assignments.filter.draft": "مسوّدات",
    "teacher.assignments.filter.closed": "مقفولة",
    "teacher.assignments.due": "أجل {d}",
    "teacher.assignments.avg": "المعدّل",
    "teacher.assignments.view": "شوف",
    "teacher.assignments.grade": "صحّح",
    "teacher.assignments.grade.toast": "قائمة التصحيح تجي قريب",
    "teacher.assignments.opening": "قاعد نحلّ \"{title}\"",
    "teacher.assignments.more": "أكثر",
    "teacher.assignments.status.draft": "مسوّدة",
    "teacher.assignments.status.active": "نشيط",
    "teacher.assignments.status.grading": "للتصحيح",
    "teacher.assignments.status.closed": "مقفول",

    // Teacher analytics
    "teacher.analytics.tag": "التحليلات",
    "teacher.analytics.title": "تحليلات القسم",
    "teacher.analytics.subtitle": "دينامكية 6 جمع، ثغرات المواضيع، و التفاعل.",
    "teacher.analytics.metric.students": "مجموع التلامذة",
    "teacher.analytics.metric.students.delta": "+6 هالثلاثي",
    "teacher.analytics.metric.mastery": "معدّل الإتقان",
    "teacher.analytics.metric.mastery.delta": "+9نقاط مقارنة بالجمعة 1",
    "teacher.analytics.metric.xp": "XP الأسبوعي",
    "teacher.analytics.metric.xp.delta": "+18%",
    "teacher.analytics.metric.risk": "في خطر",
    "teacher.analytics.metric.risk.delta": "-2 مقارنة بالجمعة اللي فاتت",
    "teacher.analytics.trend.title": "تطور الإتقان",
    "teacher.analytics.trend.desc": "المعدّل المتحرّك للأقسام على آخر 6 جمع.",
    "teacher.analytics.gaps.title": "ثغرات المواضيع",
    "teacher.analytics.gaps.desc": "فين لازم تركّز على المراجعة.",
    "teacher.analytics.gaps.gap": "فرق {n}%",
    "teacher.analytics.per.title": "تفاصيل حسب القسم",
    "teacher.analytics.per.desc": "قارن الإتقان، التفاعل، و الدينامكية.",
    "teacher.analytics.th.class": "القسم",
    "teacher.analytics.th.students": "التلامذة",
    "teacher.analytics.th.mastery": "الإتقان",
    "teacher.analytics.th.streaks": "السلاسل النشيطة",
    "teacher.analytics.th.xp": "XP الأسبوعي",
    "teacher.analytics.th.momentum": "الدينامكية",
    "teacher.analytics.grade_label": "المستوى {g}",
    "teacher.analytics.momentum.strong": "قوي",
    "teacher.analytics.momentum.building": "في تطوّر",

    // Teacher meetings (Zoom)
    "teacher.meetings.tag": "حصص أونلاين",
    "teacher.meetings.title": "برمج حصة زووم",
    "teacher.meetings.subtitle": "أعمل حصة أونلاين و القسم يتنبّه أوتوماتيك.",
    "teacher.meetings.form.title": "حصة جديدة",
    "teacher.meetings.form.desc": "أعمل رابط زووم و ابعثو للتلامذة الكل في القسم.",
    "teacher.meetings.field.class": "القسم",
    "teacher.meetings.field.title": "عنوان الحصة",
    "teacher.meetings.field.title.ph": "مثلا مراجعة الفصل 5",
    "teacher.meetings.field.when": "التاريخ و الساعة",
    "teacher.meetings.field.duration": "المدّة (دقيقة)",
    "teacher.meetings.field.zoom": "رابط زووم",
    "teacher.meetings.field.zoom.ph": "https://us02web.zoom.us/j/…",
    "teacher.meetings.field.notes": "ملاحظات (اختياري)",
    "teacher.meetings.field.notes.ph": "المحتوى، جدول الأعمال…",
    "teacher.meetings.will_notify": "بش نبعثو إيمايل و تنبيه لـ {n} تلميذ.",
    "teacher.meetings.submit": "برمج و ابعث",
    "teacher.meetings.err.required": "أكمل العنوان و التاريخ و القسم و الرابط.",
    "teacher.meetings.err.zoom": "لازم رابط زووم صحيح.",
    "teacher.meetings.toast.sent": "« {title} » تبعثت لـ {n} تلميذ",
    "teacher.meetings.toast.desc": "الدعوات بالإيمايل قاعدة تتبعث.",
    "teacher.meetings.upcoming": "الحصص الجايّة",
    "teacher.meetings.upcoming.count": "{n} مبرمجة",
    "teacher.meetings.past": "الحصص الفايتة",
    "teacher.meetings.empty": "ما فماش حصة مبرمجة.",
    "teacher.meetings.min": "د",
    "teacher.meetings.action.copy": "أنسخ الرابط",
    "teacher.meetings.action.copied": "الرابط تنسخ",
    "teacher.meetings.action.open": "أفتح زووم",
    "teacher.meetings.action.delete": "أحذف",
    "teacher.meetings.action.edit": "بدّل",
    "teacher.meetings.edit.title": "بدّل الحصة",
    "teacher.meetings.edit.desc": "بدّل التفاصيل. التلامذة بش يوصلهم تنبيه جديد.",
    "teacher.meetings.edit.submit": "سجّل و ابعث تنبيه",
    "teacher.meetings.edit.cancel": "ألغي",
    "teacher.meetings.updated": "« {title} » تبدّلت — {n} تلميذ توصلهم تنبيه",
    "teacher.meetings.confirm.delete": "تحذف الحصة و تلغي التنبيه؟",
    "teacher.meetings.deleted": "الحصة تحذفت",
    "teacher.meetings.history.show": "شوف تاريخ التبديلات",
    "teacher.meetings.history.hide": "خبّي التاريخ",
    "teacher.meetings.history.edits": "{n} تبديل",
    "teacher.meetings.history.field.title": "العنوان",
    "teacher.meetings.history.field.className": "القسم",
    "teacher.meetings.history.field.startsAt": "الوقت",
    "teacher.meetings.history.field.durationMin": "المدة (د)",
    "teacher.meetings.history.field.zoomUrl": "رابط زووم",
    "teacher.meetings.history.field.notes": "ملاحظات",

    // Student — upcoming Zoom
    "student.meetings.title": "الحصص الجايّة على زووم",
    "student.meetings.desc": "الدروس أونلاين اللي برمجولك الأساتذة.",
    "student.meetings.join": "أدخل",
    "student.meetings.min": "د",
    "student.meetings.empty": "ما فماش حصة جاية.",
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
const STORAGE_KEY = "mg_lang_v2";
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
