import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { PrefsToggle } from "@/components/prefs-toggle";
import { HERO_TITLE2_VARIANTS, useI18n } from "@/lib/i18n";
import { checkAuthStatusFn } from "@/lib/auth-guard";
import { dashboardPathForRole, type Role } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MathGenius AI — Master math with a Socratic AI tutor" },
      {
        name: "description",
        content:
          "MathGenius AI guides students to the answer with a Socratic tutor built for math.",
      },
      { property: "og:title", content: "MathGenius AI" },
      {
        property: "og:description",
        content: "A Socratic AI tutor built for math.",
      },
    ],
  }),
  beforeLoad: async () => {
    const status = await checkAuthStatusFn();
    if (status.isAuthenticated && !status.isBlocked) {
      throw redirect({ to: dashboardPathForRole((status.role as Role) || "student") });
    }
  },
  component: Landing,
});

function Landing() {
  const { t, lang } = useI18n();
  const variants = HERO_TITLE2_VARIANTS[lang];
  const [wordIndex, setWordIndex] = useState(0);

  useEffect(() => {
    setWordIndex(0);
    if (variants.length <= 1) return;
    const id = window.setInterval(() => {
      setWordIndex((i) => (i + 1) % variants.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, [variants]);

  return (
    <div className="relative min-h-screen text-foreground">
      {/* Top bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary shadow-glow">
            <span className="font-display text-sm font-bold text-primary-foreground">∑</span>
          </div>
          <span className="font-display text-lg font-semibold tracking-tight">MathGenius AI</span>
        </Link>
        <PrefsToggle />
      </header>

      {/* Centered hero */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-120px)] w-full max-w-3xl flex-col items-center justify-center px-6 text-center">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium uppercase tracking-widest text-primary">
          {t("hero.students_only")}
        </span>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="font-display min-w-0 text-4xl font-bold leading-tight tracking-tight sm:text-6xl"
        >
          <span className="block min-w-0">{t("hero.title1")}</span>
          <span
            className="relative block w-full min-w-0 whitespace-nowrap break-keep text-4xl sm:text-6xl lg:text-7xl"
            style={{ perspective: "1000px" }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={variants[wordIndex]}
                initial={{ opacity: 0, y: "0.4em", rotateX: -45, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                exit={{ opacity: 0, y: "-0.4em", rotateX: 45, scale: 1.04 }}
                transition={{
                  duration: 0.8,
                  ease: [0.76, 0, 0.24, 1],
                  opacity: { duration: 0.5, ease: [0.55, 0, 0.45, 1] },
                  scale: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
                }}
                className="text-gradient-electric inline-block min-w-0 will-change-transform"
                style={{ transformOrigin: "50% 55%" }}
              >
                {variants[wordIndex]}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
          className="mt-6 max-w-xl text-base text-muted-foreground sm:text-lg"
        >
          {t("hero.subtitle")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:gap-4"
        >
          <Button asChild size="lg" className="gap-2 shadow-glow">
            <Link to="/signup">
              {t("hero.cta.primary")}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/signin">{t("hero.cta.secondary")}</Link>
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
