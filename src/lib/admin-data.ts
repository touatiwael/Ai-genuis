export interface OrgUser {
  id: string;
  name: string;
  email: string;
  role: "student" | "teacher" | "admin";
  status: "active" | "invited" | "suspended";
  lastActive: string;
  joined: string;
}

export const ORG_USERS: OrgUser[] = [
  {
    id: "u1",
    name: "Ms. Rivera",
    email: "rivera@school.edu",
    role: "teacher",
    status: "active",
    lastActive: "2h ago",
    joined: "2024-08-15",
  },
  {
    id: "u2",
    name: "Mr. Okafor",
    email: "okafor@school.edu",
    role: "teacher",
    status: "active",
    lastActive: "5h ago",
    joined: "2024-09-01",
  },
  {
    id: "u3",
    name: "Layla Ben Ali",
    email: "layla@school.edu",
    role: "student",
    status: "active",
    lastActive: "2h ago",
    joined: "2024-09-05",
  },
  {
    id: "u4",
    name: "Marcus Chen",
    email: "marcus@school.edu",
    role: "student",
    status: "active",
    lastActive: "1d ago",
    joined: "2024-09-05",
  },
  {
    id: "u5",
    name: "Priya Patel",
    email: "priya@school.edu",
    role: "student",
    status: "active",
    lastActive: "3d ago",
    joined: "2024-09-05",
  },
  {
    id: "u6",
    name: "Sam Nakamura",
    email: "sam@school.edu",
    role: "student",
    status: "invited",
    lastActive: "—",
    joined: "2026-07-02",
  },
  {
    id: "u7",
    name: "Diana Ruiz",
    email: "ruiz@school.edu",
    role: "admin",
    status: "active",
    lastActive: "1h ago",
    joined: "2024-08-01",
  },
  {
    id: "u8",
    name: "Old Account",
    email: "legacy@school.edu",
    role: "student",
    status: "suspended",
    lastActive: "62d ago",
    joined: "2023-01-10",
  },
];

export interface ContentItem {
  id: string;
  title: string;
  type: "Lesson" | "Practice Set" | "Assessment";
  author: string;
  submitted: string;
  status: "pending" | "approved" | "flagged";
}

export const CONTENT_QUEUE: ContentItem[] = [
  {
    id: "co1",
    title: "Trigonometric Identities: Deep Dive",
    type: "Lesson",
    author: "Mr. Okafor",
    submitted: "2h ago",
    status: "pending",
  },
  {
    id: "co2",
    title: "AP Stats Chapter 3 Quiz",
    type: "Assessment",
    author: "Ms. Rivera",
    submitted: "5h ago",
    status: "pending",
  },
  {
    id: "co3",
    title: "Linear Algebra Warm-ups",
    type: "Practice Set",
    author: "Community",
    submitted: "1d ago",
    status: "flagged",
  },
  {
    id: "co4",
    title: "Introduction to Vectors",
    type: "Lesson",
    author: "Ms. Rivera",
    submitted: "2d ago",
    status: "approved",
  },
  {
    id: "co5",
    title: "Probability Distributions",
    type: "Lesson",
    author: "Community",
    submitted: "3d ago",
    status: "flagged",
  },
];

export const GROWTH_TREND = [
  { month: "Jan", users: 480, sessions: 3100 },
  { month: "Feb", users: 620, sessions: 4200 },
  { month: "Mar", users: 780, sessions: 5600 },
  { month: "Apr", users: 940, sessions: 7300 },
  { month: "May", users: 1180, sessions: 9200 },
  { month: "Jun", users: 1420, sessions: 11800 },
];

export interface SystemEvent {
  id: string;
  ts: string;
  message: string;
  severity: "info" | "warn" | "error";
}

export const SYSTEM_LOG: SystemEvent[] = [
  {
    id: "e1",
    ts: "12:04",
    message: "AI Gateway request spike (+220%) — auto-scaling triggered",
    severity: "warn",
  },
  { id: "e2", ts: "10:41", message: "Nightly analytics job completed in 82s", severity: "info" },
  { id: "e3", ts: "09:15", message: "New teacher onboarded: Mr. Okafor", severity: "info" },
  { id: "e4", ts: "08:22", message: "3 flagged content items require review", severity: "warn" },
  { id: "e5", ts: "07:58", message: "Database backup verified (snapshot #4211)", severity: "info" },
];
