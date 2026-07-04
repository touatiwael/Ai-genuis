import { defineMcp } from "@lovable.dev/mcp-js";

import generatePracticeQuestion from "./tools/generate-practice-question";
import tutorAsk from "./tools/tutor-ask";

export default defineMcp({
  name: "mathgenius-mcp",
  title: "MathGenius AI",
  version: "0.1.0",
  instructions:
    "Tools for MathGenius AI: generate adaptive math practice questions scaled to a student's XP and ask the Socratic math tutor for guided help. Languages: French (fr) and Tunisian Arabic (tn).",
  tools: [generatePracticeQuestion, tutorAsk],
});
