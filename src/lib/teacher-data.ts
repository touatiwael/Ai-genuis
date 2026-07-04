export interface TeacherClass {
  id: string;
  name: string;
  grade: string;
  studentCount: number;
  avgMastery: number; // 0-100
  activeStreaks: number;
  weeklyXp: number;
  color: string; // tailwind bg-* token safe
}

export const CLASSES: TeacherClass[] = [
  { id: "c1", name: "Algebra II — Period 1", grade: "10th", studentCount: 28, avgMastery: 74, activeStreaks: 19, weeklyXp: 8420, color: "primary" },
  { id: "c2", name: "Geometry Honors", grade: "9th", studentCount: 24, avgMastery: 81, activeStreaks: 22, weeklyXp: 9110, color: "gold" },
  { id: "c3", name: "Pre-Calculus", grade: "11th", studentCount: 22, avgMastery: 58, activeStreaks: 11, weeklyXp: 5230, color: "success" },
  { id: "c4", name: "AP Calculus BC", grade: "12th", studentCount: 18, avgMastery: 68, activeStreaks: 14, weeklyXp: 7050, color: "primary" },
];

export type AssignmentStatus = "draft" | "active" | "grading" | "closed";

export interface Assignment {
  id: string;
  title: string;
  className: string;
  topic: "Algebra" | "Geometry" | "Calculus" | "Probability";
  dueDate: string; // ISO date
  status: AssignmentStatus;
  submitted: number;
  total: number;
  avgScore?: number;
}

export const ASSIGNMENTS: Assignment[] = [
  { id: "a1", title: "Quadratic Formula Drill", className: "Algebra II — Period 1", topic: "Algebra", dueDate: "2026-07-08", status: "active", submitted: 22, total: 28, avgScore: 82 },
  { id: "a2", title: "Triangle Congruence Proofs", className: "Geometry Honors", topic: "Geometry", dueDate: "2026-07-06", status: "grading", submitted: 24, total: 24, avgScore: 88 },
  { id: "a3", title: "Limits Practice Set 3", className: "Pre-Calculus", topic: "Calculus", dueDate: "2026-07-10", status: "active", submitted: 9, total: 22 },
  { id: "a4", title: "Derivatives from First Principles", className: "AP Calculus BC", topic: "Calculus", dueDate: "2026-07-12", status: "active", submitted: 4, total: 18 },
  { id: "a5", title: "Probability Foundations Quiz", className: "Algebra II — Period 1", topic: "Probability", dueDate: "2026-06-28", status: "closed", submitted: 28, total: 28, avgScore: 76 },
  { id: "a6", title: "Chapter 5 Review", className: "Geometry Honors", topic: "Geometry", dueDate: "2026-07-15", status: "draft", submitted: 0, total: 24 },
];

export interface StudentRow {
  id: string;
  name: string;
  className: string;
  mastery: number;
  streak: number;
  lastActive: string;
  atRisk: boolean;
}

export const STUDENTS: StudentRow[] = [
  { id: "s1", name: "Layla Ben Ali", className: "Algebra II — Period 1", mastery: 91, streak: 12, lastActive: "2h ago", atRisk: false },
  { id: "s2", name: "Marcus Chen", className: "Algebra II — Period 1", mastery: 88, streak: 9, lastActive: "5h ago", atRisk: false },
  { id: "s3", name: "Sofia Rodriguez", className: "Geometry Honors", mastery: 94, streak: 21, lastActive: "1h ago", atRisk: false },
  { id: "s4", name: "Amir Haddad", className: "AP Calculus BC", mastery: 42, streak: 0, lastActive: "6d ago", atRisk: true },
  { id: "s5", name: "Emma Thompson", className: "Pre-Calculus", mastery: 38, streak: 0, lastActive: "9d ago", atRisk: true },
  { id: "s6", name: "Yuki Tanaka", className: "AP Calculus BC", mastery: 79, streak: 15, lastActive: "3h ago", atRisk: false },
  { id: "s7", name: "Diego Martinez", className: "Geometry Honors", mastery: 66, streak: 4, lastActive: "1d ago", atRisk: false },
  { id: "s8", name: "Priya Patel", className: "Pre-Calculus", mastery: 51, streak: 2, lastActive: "2d ago", atRisk: true },
];

export const CLASS_TREND = [
  { week: "W1", mastery: 58 },
  { week: "W2", mastery: 62 },
  { week: "W3", mastery: 65 },
  { week: "W4", mastery: 69 },
  { week: "W5", mastery: 71 },
  { week: "W6", mastery: 74 },
];

export const TOPIC_BREAKDOWN = [
  { topic: "Algebra", mastery: 78, gap: 22 },
  { topic: "Geometry", mastery: 81, gap: 19 },
  { topic: "Calculus", mastery: 55, gap: 45 },
  { topic: "Probability", mastery: 62, gap: 38 },
];
