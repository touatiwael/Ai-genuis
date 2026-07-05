import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

const questionSchema = z.object({
  question: z.string(),
  choices: z.array(z.string()).length(4),
  correctIndex: z.number().min(0).max(3),
  explanation: z.string(),
});

export default defineTool({
  name: "generate_practice_question",
  title: "Generate practice question",
  description:
    "Generate a multiple-choice math practice question scaled to a student's XP. Returns the question, 4 choices, the correct index, and a short explanation.",
  inputSchema: {
    xp: z.number().min(0).describe("Student XP; higher XP yields harder questions."),
    lang: z.enum(["fr", "tn"]).default("fr").describe("Language: 'fr' French or 'tn' Tunisian Arabic."),
  },
  annotations: { readOnlyHint: true, idempotentHint: false, openWorldHint: false },
  handler: async ({ xp, lang }) => {
    const key = process.env.GROQ_API_KEY;
    if (!key) {
      return { content: [{ type: "text", text: "GROQ_API_KEY is not configured" }], isError: true };
    }

    const difficulty = xp < 200 ? "easy" : xp < 800 ? "medium" : xp < 2000 ? "hard" : "expert";
    const language =
      lang === "tn"
        ? "Rédige la question et les choix en tunisien (darija tunisienne, écriture arabe uniquement). N'utilise aucune autre écriture (comme l'hindi) ni d'autres dialectes maghrébins."
        : "Rédige la question et les choix en français.";
    const prompt = `Génère une question de mathématiques à choix multiples.
Niveau: ${difficulty}.
${language}
Exigences: 1 question claire, exactement 4 choix, un seul correct, explication courte. N'utilise aucun emoji.
Réponds en JSON strict: {"question":string,"choices":[string,string,string,string],"correctIndex":0..3,"explanation":string}`;

    const { createOpenAICompatible } = await import("@ai-sdk/openai-compatible");
    const groq = createOpenAICompatible({
      name: "groq",
      baseURL: "https://api.groq.com/openai/v1",
      apiKey: key,
    });
    const { generateText, Output, NoObjectGeneratedError } = await import("ai");
    try {
      const { output } = await generateText({
        model: groq("llama-3.3-70b-versatile"),
        output: Output.object({ schema: questionSchema }),
        prompt,
      });
      return {
        content: [{ type: "text", text: JSON.stringify({ ...output, difficulty }, null, 2) }],
        structuredContent: { ...output, difficulty },
      };
    } catch (error) {
      const msg = NoObjectGeneratedError.isInstance(error)
        ? "Model returned invalid format."
        : error instanceof Error
          ? error.message
          : "Unknown error";
      return { content: [{ type: "text", text: msg }], isError: true };
    }
  },
});
