import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Sparkles, Brain, LineChart, Trophy, GraduationCap, Users, Check, Zap, ShieldCheck, Infinity as InfinityIcon, Languages, BookOpen } from "lucide-react";

import heroImage from "@/assets/hero-math.jpg";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PrefsToggle } from "@/components/prefs-toggle";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MathGenius AI — Master math with a Socratic AI tutor" },
      {
        name: "description",
        content:
          "Adaptive lessons, live LaTeX rendering, gamified progress, and analytics for classrooms — powered by a Socratic AI tutor.",
      },
    ],
  }),
  component: Landing,
});

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const duration = 1400;
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);

  return (
    <span ref={ref} className="font-display text-5xl font-bold tabular-nums text-gradient-electric">
      {n.toLocaleString()}
      {suffix}
    </span>
  );
}

const socratic = [
  {
    icon: Brain,
    title: "Ask, don't tell",
    body: "The tutor never dumps the answer. It surfaces the next question that unlocks the concept, so students build intuition — not memorized steps.",
  },
  {
    icon: Sparkles,
    title: "Live LaTeX reasoning",
    body: "Every derivation renders inline in crisp typography. Students see the math the way mathematicians write it, on the page and in the chat.",
  },
  {
    icon: LineChart,
    title: "Mastery, measured",
    body: "Topic-level analytics turn every quiz into signal. Weak spots surface as tomorrow's study plan, automatically.",
  },
];

const testimonials = [
  { name: "Ada, Grade 11", quote: "It never gives me the answer — and somehow I finally get it." },
  { name: "Mr. Okafor, Teacher", quote: "I can see exactly which topic each student is stuck on. It changed how I plan lessons." },
  { name: "Priya, Grade 9", quote: "I actually look forward to my streak. First time math has felt like a game to me." },
];

const features = [
  { icon: Zap, title: "Adaptive practice", body: "Problems retune to each student's edge — never too easy, never a wall." },
  { icon: BookOpen, title: "Curriculum-aligned", body: "Common Core, IB, and Cambridge tracks out of the box, plus custom units." },
  { icon: Languages, title: "Four languages", body: "English, French, Arabic, and Tunisian with full RTL — swap mid-lesson." },
  { icon: Trophy, title: "Streaks & XP", body: "Gamified progress that rewards showing up, not just being fast." },
  { icon: ShieldCheck, title: "Teacher-safe", body: "COPPA/FERPA-ready, human moderation on flagged content, audit trails." },
  { icon: InfinityIcon, title: "Unlimited attempts", body: "Every quiz is a rehearsal — the tutor walks students back through misses." },
];

const pricing = [
  {
    name: "Student",
    price: "Free",
    tag: "forever",
    blurb: "For learners who want to master math on their own.",
    features: ["Socratic AI tutor", "Adaptive practice sets", "Streaks & XP", "1 device"],
    cta: "Start learning",
    highlight: false,
  },
  {
    name: "Classroom",
    price: "$8",
    tag: "/student/mo",
    blurb: "For teachers running a full class or grade level.",
    features: ["Everything in Student", "Class heatmap analytics", "Assignments & grade book", "Roster + SSO", "Priority support"],
    cta: "Start free 30-day trial",
    highlight: true,
  },
  {
    name: "District",
    price: "Custom",
    tag: "annual",
    blurb: "For schools and districts rolling out at scale.",
    features: ["Everything in Classroom", "Admin & compliance suite", "SAML SSO + provisioning", "Dedicated success manager", "Custom curriculum"],
    cta: "Talk to sales",
    highlight: false,
  },
];

const faqs = [
  {
    q: "How is this different from a general-purpose AI chatbot?",
    a: "MathGenius never hands over the answer. It uses a Socratic loop, tuned on classroom transcripts, to walk students to the concept — and every step renders in real LaTeX so the math is legible, not paraphrased.",
  },
  {
    q: "Which curricula does it support?",
    a: "Common Core (US), International Baccalaureate, Cambridge IGCSE/A-Level, and French Baccalauréat by default. Teachers can also upload their own units and MathGenius will align practice automatically.",
  },
  {
    q: "Is student data safe?",
    a: "Yes. We're COPPA and FERPA-ready, data is encrypted in transit and at rest, we never sell student data, and admins get full audit trails. See the trust center for the current SOC 2 report.",
  },
  {
    q: "Can students use it at home?",
    a: "Absolutely. Every student account works on any device with a browser. Teachers see the same mastery signal whether the work happened in class or at the kitchen table.",
  },
  {
    q: "What does 'Classroom' billing look like in practice?",
    a: "You're only billed for active seats each month. Add or remove students anytime — pro-rated within the same billing cycle. Annual plans get two months free.",
  },
  {
    q: "Do you offer scholarships or Title I pricing?",
    a: "Yes. If your school qualifies for Title I funding, or you're a nonprofit tutoring org, reach out and we'll waive fees for eligible seats.",
  },
];

function Landing() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-border/50 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary shadow-glow">
              <span className="font-display text-sm font-bold text-primary-foreground">∑</span>
            </div>
            <span className="font-display text-lg font-semibold tracking-tight">MathGenius AI</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#how" className="transition hover:text-foreground">{t("nav.how")}</a>
            <a href="#features" className="transition hover:text-foreground">Features</a>
            <a href="#pricing" className="transition hover:text-foreground">Pricing</a>
            <a href="#faq" className="transition hover:text-foreground">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <PrefsToggle />
            <Button asChild variant="ghost">
              <Link to="/signin">{t("nav.signin")}</Link>
            </Button>
            <Button asChild>
              <Link to="/signup">{t("nav.getStarted")}</Link>
            </Button>
          </div>
        </div>
      </header>


      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-grid-faint opacity-40" />
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-2 md:py-28 md:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="flex flex-col justify-center"
          >
            <Badge variant="secondary" className="mb-6 w-fit gap-2 border border-primary/30 bg-primary/10 text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-gold" />
              {t("hero.badge")}
            </Badge>
            <h1 className="font-display text-5xl font-bold leading-[1.05] md:text-6xl">
              {t("hero.title1")}{" "}
              <span className="text-gradient-electric">{t("hero.title2")}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              {t("hero.subtitle")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="gap-2 shadow-glow">
                <Link to="/signup">
                  {t("hero.cta.primary")} <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/signin">{t("hero.cta.secondary")}</Link>
              </Button>
            </div>

            <p className="mt-5 font-mono text-xs text-muted-foreground">
              e^{"{iπ}"} + 1 = 0 &nbsp;·&nbsp; ∫₀^∞ e^{"{-x²}"} dx = √π/2
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
            className="relative"
          >
            <div className="absolute -inset-6 rounded-4xl bg-primary/20 blur-3xl" />
            <div className="relative overflow-hidden rounded-3xl border border-border shadow-glow">
              <img
                src={heroImage}
                alt="Glowing mathematical formulas and geometry floating in deep space"
                width={1536}
                height={1024}
                className="h-full w-full object-cover"
              />
            </div>
          </motion.div>
        </div>

        {/* Stats */}
        <div className="mx-auto max-w-7xl border-t border-border/50 px-6 py-12">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {[
              { to: 48200, suffix: "+", label: "Students learning" },
              { to: 1240, suffix: "", label: "Classrooms enrolled" },
              { to: 96, suffix: "%", label: "Mastery uplift" },
              { to: 2100000, suffix: "+", label: "Problems solved" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <Counter to={s.to} suffix={s.suffix} />
                <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Socratic methodology */}
      <section id="how" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">The method</p>
          <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">
            Three moves that make math click.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Every session runs on our Socratic loop — designed with teachers, tuned on real classrooms.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {socratic.map((s, i) => (
            <RevealCard key={s.title} delay={i * 0.1}>
              <Card className="group h-full border-border/60 bg-surface/60 backdrop-blur transition hover:-translate-y-1 hover:border-primary/50">
                <CardContent className="p-8">
                  <div className="mb-6 grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl font-semibold">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </CardContent>
              </Card>
            </RevealCard>
          ))}
        </div>
      </section>

      {/* Analytics preview */}
      <section id="analytics" className="border-y border-border/50 bg-surface/30">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-2">
          <div className="flex flex-col justify-center">
            <p className="font-mono text-xs uppercase tracking-widest text-primary">For teachers</p>
            <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">
              See every student's <span className="text-gradient-electric">weak spot</span>.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Topic heatmaps, engagement lines, and quiz-level drill-downs. Grade less, teach more.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {["Auto-generated weekly study plans", "Class-wide topic heatmap", "Assignment-level grade book"].map((t) => (
                <li key={t} className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  <span className="text-foreground/90">{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <RevealCard>
            <Card className="border-border/60 bg-background/60 shadow-glow backdrop-blur">
              <CardContent className="p-6">
                <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-mono">class_avg_by_topic.tsv</span>
                  <span>Last 30 days</span>
                </div>
                <div className="space-y-3">
                  {[
                    { topic: "Algebra", value: 92, tone: "bg-success" },
                    { topic: "Geometry", value: 78, tone: "bg-primary" },
                    { topic: "Calculus", value: 54, tone: "bg-warning" },
                    { topic: "Statistics", value: 87, tone: "bg-primary" },
                    { topic: "Trigonometry", value: 41, tone: "bg-destructive" },
                  ].map((row, i) => (
                    <motion.div
                      key={row.topic}
                      initial={{ opacity: 0, x: -8 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.05 * i, duration: 0.5 }}
                      className="flex items-center gap-4"
                    >
                      <div className="w-24 text-xs text-muted-foreground">{row.topic}</div>
                      <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${row.value}%` }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.1 + i * 0.05, duration: 0.9, ease: "easeOut" }}
                          className={`absolute inset-y-0 left-0 ${row.tone}`}
                        />
                      </div>
                      <div className="w-10 text-right font-mono text-xs tabular-nums">{row.value}%</div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </RevealCard>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Features</p>
          <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">Everything a math classroom needs.</h2>
          <p className="mt-4 text-muted-foreground">
            One dashboard for students, teachers, and admins — designed with the classroom, not around it.
          </p>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <RevealCard key={f.title} delay={i * 0.05}>
              <Card className="h-full border-border/60 bg-surface/50 transition hover:border-primary/40">
                <CardContent className="p-6">
                  <div className="mb-4 grid h-10 w-10 place-items-center rounded-lg bg-primary/15 text-primary ring-1 ring-primary/25">
                    <f.icon className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
                </CardContent>
              </Card>
            </RevealCard>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-y border-border/50 bg-surface/30">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-primary">Pricing</p>
            <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">
              Free for students. Fair for schools.
            </h2>
            <p className="mt-4 text-muted-foreground">
              Individual learners never pay a cent. Classrooms and districts pay only for active seats.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {pricing.map((p, i) => (
              <RevealCard key={p.name} delay={i * 0.08}>
                <Card
                  className={cn(
                    "relative h-full border-border/60 bg-background/70",
                    p.highlight && "border-primary/60 bg-surface/70 shadow-glow",
                  )}
                >
                  {p.highlight && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 gap-1 border-primary/40 bg-primary text-primary-foreground">
                      <Sparkles className="h-3 w-3" /> Most popular
                    </Badge>
                  )}
                  <CardContent className="flex h-full flex-col p-8">
                    <p className="font-display text-lg font-semibold">{p.name}</p>
                    <div className="mt-4 flex items-baseline gap-1">
                      <span className="font-display text-4xl font-bold">{p.price}</span>
                      <span className="text-sm text-muted-foreground">{p.tag}</span>
                    </div>
                    <p className="mt-3 min-h-[3rem] text-sm text-muted-foreground">{p.blurb}</p>
                    <ul className="mt-6 space-y-2.5 text-sm">
                      {p.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <Check
                            className={cn(
                              "mt-0.5 h-4 w-4 shrink-0",
                              p.highlight ? "text-primary" : "text-success",
                            )}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      asChild
                      className={cn("mt-8 w-full", p.highlight && "shadow-glow")}
                      variant={p.highlight ? "default" : "outline"}
                    >
                      <Link to="/signup">{p.cta}</Link>
                    </Button>
                  </CardContent>
                </Card>
              </RevealCard>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">FAQ</p>
          <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">Questions, answered.</h2>
        </div>
        <RevealCard>
          <Accordion type="single" collapsible className="mt-12 w-full">
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={`item-${i}`} className="border-border/60">
                <AccordionTrigger className="text-left font-display text-base font-semibold hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </RevealCard>
      </section>


      {/* Testimonials */}
      <section id="voices" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">Voices</p>
          <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">Loved in classrooms.</h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <RevealCard key={t.name} delay={i * 0.08}>
              <Card className="h-full border-border/60 bg-surface/60">
                <CardContent className="p-8">
                  <p className="text-lg leading-relaxed">"{t.quote}"</p>
                  <p className="mt-6 font-mono text-xs text-muted-foreground">— {t.name}</p>
                </CardContent>
              </Card>
            </RevealCard>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="relative overflow-hidden rounded-3xl border border-primary/40 bg-gradient-to-br from-primary/25 via-surface to-background p-10 md:p-16">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
          <div className="relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold md:text-4xl">Ready to think in math?</h2>
              <p className="mt-3 max-w-lg text-muted-foreground">
                Join thousands of students and teachers already learning with MathGenius AI.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="gap-2 shadow-glow">
                <Link to="/signup">
                  <GraduationCap className="h-4 w-4" /> I'm a student
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/signup">
                  <Users className="h-4 w-4" /> I'm a teacher
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground md:flex-row">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-gold" />
            <span>© {new Date().getFullYear()} MathGenius AI</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function RevealCard({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
