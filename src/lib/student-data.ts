export interface PracticeProblem {
  id: string;
  prompt: string;
  tex: string;
  choices: { key: string; label: string; correct: boolean }[];
  hint: string;
  explanation: string;
  topic: string;
}

export const LESSONS = [
  {
    id: "1",
    title: "Algebra Basics",
    summary: "Learn algebra",
    topic: "Algebra",
    progress: 1,
    tex: "x = 2",
  },
  {
    id: "2",
    title: "Geometry Basics",
    summary: "Learn geometry",
    topic: "Geometry",
    progress: 0.5,
    tex: "a^2",
  },
];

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

import { useQuery } from "@tanstack/react-query";

export function useWeeklyActivity() {
  const query = useQuery({
    queryKey: ["student", "weekly-activity"],
    queryFn: async () => {
      return [] as { day: string; xp: number; minutes: number }[];
    },
    staleTime: 60_000,
  });
  return query.data ?? [];
}

export function useTopicMastery() {
  const query = useQuery({
    queryKey: ["student", "topic-mastery"],
    queryFn: async () => {
      return [] as { topic: string; mastery: number }[];
    },
    staleTime: 60_000,
  });
  return query.data ?? [];
}

export function useAchievements() {
  const query = useQuery({
    queryKey: ["student", "achievements"],
    queryFn: async () => {
      return [] as { id: string; label: string; earned: boolean; icon: string }[];
    },
    staleTime: 60_000,
  });
  return query.data ?? [];
}
