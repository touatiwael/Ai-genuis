import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const SYSTEM_FR = `Tu es un tuteur socratique de mathématiques. Guide l'élève par des questions courtes, ne donne jamais la solution complète d'un coup. Utilise LaTeX pour les formules ($...$ ou $$...$$). N'utilise aucun emoji. Réponds en français.`;
const SYSTEM_TN = `أنت تيوتور رياضيات سقراطي. عاون التلميذ باش يوصل للحل بروحه، بأسئلة قصيرة، ما تعطيهش الحل الكامل من الأول. استعمل LaTeX للصيغ. ما تستعملش أي إيموجي. جاوب بالتونسي.`;

export default defineTool({
  name: "tutor_ask",
  title: "Ask the MathGenius tutor",
  description:
    "Ask the Socratic math tutor a single question. Returns a guided response that nudges the student toward the answer rather than solving it outright.",
  inputSchema: {
    question: z.string().min(1).describe("The student's math question."),
    lang: z.enum(["fr", "tn"]).default("fr").describe("Language: 'fr' French or 'tn' Tunisian Arabic."),
  },
  annotations: { readOnlyHint: true, idempotentHint: false, openWorldHint: false },
  handler: async ({ question, lang }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) {
      return { content: [{ type: "text", text: "LOVABLE_API_KEY is not configured" }], isError: true };
    }
    const gateway = createLovableAiGatewayProvider(key);
    const { generateText } = await import("ai");
    try {
      const { text } = await generateText({
        model: gateway("google/gemini-3-flash-preview"),
        system: lang === "tn" ? SYSTEM_TN : SYSTEM_FR,
        prompt: question,
      });
      return { content: [{ type: "text", text }] };
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      return { content: [{ type: "text", text: msg }], isError: true };
    }
  },
});
