import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { PrefsToggle } from "@/components/prefs-toggle";
import { HERO_TITLE2_VARIANTS, useI18n } from "@/lib/i18n";
import mathDoodles from "@/assets/math-doodles.png";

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
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <style>{`
        .hero-vignette {
          --vignette-center: 92%;
          --vignette-mid: 75%;
          --vignette-fade: 45%;
          --vignette-edge: 80%;
        }
        @media (min-width: 640px) {
          .hero-vignette {
            --vignette-center: 88%;
            --vignette-mid: 70%;
            --vignette-fade: 40%;
            --vignette-edge: 75%;
          }
        }
        @media (min-width: 1024px) {
          .hero-vignette {
            --vignette-center: 80%;
            --vignette-mid: 55%;
            --vignette-fade: 25%;
            --vignette-edge: 55%;
          }
        }
      `}</style>
      {/* Ambient background - chalk math doodles */}
      <div
        className="pointer-events-none absolute inset-0 bg-repeat opacity-[0.28] invert dark:invert-0 dark:opacity-[0.14] sm:opacity-[0.32] dark:sm:opacity-[0.16] lg:opacity-[0.38] dark:lg:opacity-[0.2]"
        style={{ backgroundImage: `url(${mathDoodles})`, backgroundSize: "720px 405px" }}
      />
      {/* Readability overlay: radial vignette focusing hero + edge fades */}
      <div className="hero-vignette pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--background)_var(--vignette-center),transparent)_0%,color-mix(in_oklab,var(--background)_var(--vignette-mid),transparent)_35%,color-mix(in_oklab,var(--background)_var(--vignette-fade),transparent)_65%,color-mix(in_oklab,var(--background)_var(--vignette-edge),transparent)_100%)]" />
      <div className="pointer-events-none absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-primary/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />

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
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="font-display min-w-0 text-4xl font-bold leading-tight tracking-tight sm:text-6xl"
        >
          <span className="block min-w-0">{t("hero.title1")}</span>
          <span className="relative block w-full min-w-0 whitespace-nowrap break-keep text-4xl sm:text-6xl lg:text-7xl" style={{ perspective: "1000px" }}>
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
