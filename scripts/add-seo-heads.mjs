import fs from "fs";
import path from "path";

const routesDir = "c:/Users/Pash/Documents/GitHub/formula-flight-lab/src/routes";

const routeTitles = {
  "student.lessons.tsx": "Lessons",
  "student.practice.tsx": "Practice",
  "student.profile.tsx": "Student Profile",
  "student.progress.tsx": "Progress",
  "student.settings.tsx": "Settings",
  "teacher.analytics.tsx": "Analytics",
  "teacher.assignments.tsx": "Assignments",
  "teacher.classes.tsx": "Classes",
  "teacher.meetings.tsx": "Meetings",
  "teacher.profile.tsx": "Teacher Profile",
  "teacher.settings.tsx": "Settings",
  "admin.content.tsx": "Content Management",
  "admin.system.tsx": "System Settings",
  "admin.users.tsx": "User Management",
  "signin.tsx": "Sign In",
  "signup.tsx": "Sign Up",
  "forgot-password.tsx": "Forgot Password",
  "reset-password.tsx": "Reset Password",
};

for (const [filename, title] of Object.entries(routeTitles)) {
  const filepath = path.join(routesDir, filename);
  if (!fs.existsSync(filepath)) {
    console.log(`Skipped missing: ${filename}`);
    continue;
  }

  let content = fs.readFileSync(filepath, "utf8");

  // Check if it already has a head block
  if (content.includes("head: () =>")) {
    console.log(`Already has head: ${filename}`);
    continue;
  }

  // Add the head block to createFileRoute
  content = content.replace(
    /createFileRoute\((["'][^"']+["'])\)\(\{/,
    `createFileRoute($1)({\n  head: () => ({ meta: [{ title: "${title} — MathGenius" }] }),`,
  );

  fs.writeFileSync(filepath, content);
  console.log(`Updated ${filename}`);
}
