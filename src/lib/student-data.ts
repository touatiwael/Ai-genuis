export type LessonId =
  | "algebra-linear"
  | "algebra-quadratic"
  | "geometry-triangles"
  | "calculus-limits"
  | "calculus-derivatives"
  | "probability-basics";

export interface Lesson {
  id: LessonId;
  title: string;
  topic: "Algebra" | "Geometry" | "Calculus" | "Probability";
  level: "Beginner" | "Intermediate" | "Advanced";
  minutes: number;
  progress: number; // 0..1
  summary: string;
  tex: string;
}

export const LESSONS: Lesson[] = [
  {
    id: "algebra-linear",
    title: "Linear Equations",
    topic: "Algebra",
    level: "Beginner",
    minutes: 12,
    progress: 1,
    summary: "Isolate the variable using inverse operations across the equals sign.",
    tex: "ax + b = c \\;\\Longrightarrow\\; x = \\frac{c - b}{a}",
  },
  {
    id: "algebra-quadratic",
    title: "The Quadratic Formula",
    topic: "Algebra",
    level: "Intermediate",
    minutes: 18,
    progress: 0.6,
    summary: "Every quadratic bows to the same universal solver — meet the discriminant.",
    tex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}",
  },
  {
    id: "geometry-triangles",
    title: "Pythagorean Theorem",
    topic: "Geometry",
    level: "Beginner",
    minutes: 10,
    progress: 0.35,
    summary: "The right-triangle identity that unlocks distance in every dimension.",
    tex: "a^2 + b^2 = c^2",
  },
  {
    id: "calculus-limits",
    title: "Limits & Continuity",
    topic: "Calculus",
    level: "Intermediate",
    minutes: 22,
    progress: 0.15,
    summary: "The infinitesimal handshake between algebra and calculus.",
    tex: "\\lim_{x \\to a} f(x) = L",
  },
  {
    id: "calculus-derivatives",
    title: "Derivatives from First Principles",
    topic: "Calculus",
    level: "Advanced",
    minutes: 28,
    progress: 0,
    summary: "Slope of a curve, defined as a limit of secant lines.",
    tex: "f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}",
  },
  {
    id: "probability-basics",
    title: "Probability Foundations",
    topic: "Probability",
    level: "Beginner",
    minutes: 15,
    progress: 0,
    summary: "Sample spaces, events, and the rules that govern chance.",
    tex: "P(A \\cup B) = P(A) + P(B) - P(A \\cap B)",
  },
];

export interface PracticeProblem {
  id: string;
  prompt: string;
  tex: string;
  choices: { key: string; label: string; correct: boolean }[];
  hint: string;
  explanation: string;
  topic: Lesson["topic"];
}

export const PRACTICE: PracticeProblem[] = [
  {
    id: "p1",
    topic: "Algebra",
    prompt: "Solve for x.",
    tex: "3x + 6 = 21",
    choices: [
      { key: "a", label: "x = 3", correct: false },
      { key: "b", label: "x = 5", correct: true },
      { key: "c", label: "x = 7", correct: false },
      { key: "d", label: "x = 9", correct: false },
    ],
    hint: "Subtract 6 from both sides first, then divide by 3.",
    explanation: "3x = 15, so x = 5.",
  },
  {
    id: "p2",
    topic: "Algebra",
    prompt: "Find the roots.",
    tex: "x^2 - 5x + 6 = 0",
    choices: [
      { key: "a", label: "x = 1, 6", correct: false },
      { key: "b", label: "x = 2, 3", correct: true },
      { key: "c", label: "x = -2, -3", correct: false },
      { key: "d", label: "x = 0, 5", correct: false },
    ],
    hint: "Look for two numbers that multiply to 6 and add to 5.",
    explanation: "(x-2)(x-3) = 0, so x ∈ {2, 3}.",
  },
  {
    id: "p3",
    topic: "Geometry",
    prompt: "A right triangle has legs 3 and 4. Find the hypotenuse.",
    tex: "a = 3,\\; b = 4,\\; c = \\;?",
    choices: [
      { key: "a", label: "5", correct: true },
      { key: "b", label: "6", correct: false },
      { key: "c", label: "7", correct: false },
      { key: "d", label: "12", correct: false },
    ],
    hint: "Use a² + b² = c².",
    explanation: "9 + 16 = 25, so c = 5.",
  },
  {
    id: "p4",
    topic: "Calculus",
    prompt: "Evaluate the limit.",
    tex: "\\lim_{x \\to 2} (x^2 + 3)",
    choices: [
      { key: "a", label: "5", correct: false },
      { key: "b", label: "6", correct: false },
      { key: "c", label: "7", correct: true },
      { key: "d", label: "8", correct: false },
    ],
    hint: "The function is continuous — substitute directly.",
    explanation: "2² + 3 = 7.",
  },
  {
    id: "p5",
    topic: "Probability",
    prompt: "A fair die is rolled. P(rolling an even number)?",
    tex: "P(\\text{even})",
    choices: [
      { key: "a", label: "1/6", correct: false },
      { key: "b", label: "1/3", correct: false },
      { key: "c", label: "1/2", correct: true },
      { key: "d", label: "2/3", correct: false },
    ],
    hint: "How many even faces are on a d6?",
    explanation: "{2, 4, 6} of 6 outcomes → 3/6 = 1/2.",
  },
];

export const WEEKLY_ACTIVITY = [
  { day: "Mon", xp: 120, minutes: 15 },
  { day: "Tue", xp: 240, minutes: 28 },
  { day: "Wed", xp: 80, minutes: 10 },
  { day: "Thu", xp: 300, minutes: 35 },
  { day: "Fri", xp: 180, minutes: 22 },
  { day: "Sat", xp: 420, minutes: 48 },
  { day: "Sun", xp: 260, minutes: 30 },
];

export const TOPIC_MASTERY = [
  { topic: "Algebra", mastery: 82 },
  { topic: "Geometry", mastery: 64 },
  { topic: "Calculus", mastery: 41 },
  { topic: "Probability", mastery: 28 },
];

export const ACHIEVEMENTS = [
  { id: "streak-7", label: "7-day streak", earned: true, icon: "flame" },
  { id: "quadratic-master", label: "Quadratic Master", earned: true, icon: "target" },
  { id: "night-owl", label: "Night Owl", earned: true, icon: "moon" },
  { id: "calc-initiate", label: "Calculus Initiate", earned: false, icon: "integral" },
  { id: "streak-30", label: "30-day streak", earned: false, icon: "trophy" },
  { id: "perfect-set", label: "Perfect Practice Set", earned: false, icon: "award" },
];
