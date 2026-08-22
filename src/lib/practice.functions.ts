import { createServerFn } from "@tanstack/react-start";
import { generateText, NoObjectGeneratedError, Output } from "ai";
import { z } from "zod";

import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const DIFFICULTIES = ["easy", "medium", "hard", "expert"] as const;
type Difficulty = (typeof DIFFICULTIES)[number];

const LANGS = ["fr", "tn"] as const;
type Lang = (typeof LANGS)[number];

const questionSchema = z.object({
  question: z.string(),
  choices: z.array(z.string()),
  correctIndex: z.number(),
  explanation: z.string(),
});

export type PracticeQuestion = z.infer<typeof questionSchema> & {
  difficulty: Difficulty;
};

const InputSchema = z.object({
  xp: z.number().min(0),
  lang: z.enum(LANGS),
});

function difficultyForXp(xp: number): Difficulty {
  if (xp < 200) return "easy";
  if (xp < 800) return "medium";
  if (xp < 2000) return "hard";
  return "expert";
}

function difficultyBrief(d: Difficulty, lang: Lang): string {
  if (lang === "tn") {
    switch (d) {
      case "easy":
        return "سؤال بسيط في الحساب (جمع، طرح، ضرب، قسمة، كسور بسيطة).";
      case "medium":
        return "سؤال في الجبر البسيط أو الهندسة (معادلات من الدرجة الأولى، محيط/مساحة).";
      case "hard":
        return "سؤال في الجبر (معادلات من الدرجة الثانية) أو المثلثات.";
      case "expert":
        return "سؤال متقدم في التفاضل، النهايات، أو الاحتمالات.";
    }
  }
  switch (d) {
    case "easy":
      return "Question d'arithmétique simple (addition, soustraction, fractions faciles).";
    case "medium":
      return "Algèbre linéaire simple ou géométrie (équations du 1er degré, périmètre/aire).";
    case "hard":
      return "Algèbre (équations du 2nd degré) ou trigonométrie.";
    case "expert":
      return "Analyse avancée : dérivées, limites, probabilités.";
  }
}

function buildPrompt(difficulty: Difficulty, lang: Lang): string {
  const language =
    lang === "tn"
      ? "Rédige la question et les choix en tunisien (darija tunisienne, écriture arabe)."
      : "Rédige la question et les choix en français.";
  return `Tu génères une question de mathématiques à choix multiples pour un élève.
Niveau: ${difficulty}. ${difficultyBrief(difficulty, lang)}
${language}
Exigences strictes:
- 1 question claire, autonome, résoluble en tête ou avec calcul mental modéré
- Exactement 4 choix numérotés 0..3, tous plausibles, une seule bonne réponse
- correctIndex entre 0 et 3
- Explanation courte (1-2 phrases) qui explique le raisonnement
- N'utilise AUCUN emoji`;
}

export const generatePracticeQuestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data }): Promise<PracticeQuestion> => {
    const grokKey = process.env.XAI_API_KEY || process.env.AI_API_KEY;
    const googleKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!grokKey && !googleKey) {
      throw new Error("Missing XAI_API_KEY or GOOGLE_GENERATIVE_AI_API_KEY");
    }

    const difficulty = difficultyForXp(data.xp);
    const model = grokKey
      ? createOpenAICompatible({
          name: "xai",
          apiKey: grokKey,
          baseURL: "https://api.x.ai/v1",
        })(process.env.XAI_MODEL || "grok-3-mini")
      : createGoogleGenerativeAI({ apiKey: googleKey! })("gemini-1.5-flash");

    try {
      const { output } = await generateText({
        model,
        output: Output.object({ schema: questionSchema }),
        prompt: buildPrompt(difficulty, data.lang),
      });
      // Clamp to 4 choices + valid index
      const choices = output.choices.slice(0, 4);
      while (choices.length < 4) choices.push("—");
      const correctIndex = Math.max(0, Math.min(3, output.correctIndex));
      return {
        question: output.question,
        choices,
        correctIndex,
        explanation: output.explanation,
        difficulty,
      };
    } catch (error) {
      if (NoObjectGeneratedError.isInstance(error)) {
        throw new Error("Model returned invalid format. Please retry.");
      }
      throw error;
    }
  });
