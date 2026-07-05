import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

const SYSTEM_FR = `Tu es un tuteur socratique de mathématiques. Guide l'élève par des questions courtes, ne donne jamais la solution complète d'un coup. Utilise LaTeX pour les formules ($...$ ou $$...$$). N'utilise aucun emoji. Réponds en français.`;
const SYSTEM_TN = `أنت أستاذ تونسي وتتكلم فقط بالدارجة التونسية.
شروط اللغة:
1. اكتب فقط باستعمال الحروف العربية القياسية (أ، ب، ت، ث...).
2. يمنع منعاً باتاً استخدام أي حروف من لغات أخرى مثل الهندية أو السيريلية أو اللاتينية.
3. تجنب الكلمات باللغة العربية الفصحى أو اللهجات الأخرى (مثل جزائري أو مغربي).
4. استعمل فقط كلمات تونسية قحّة مثل: باهي، شنوة، كيفاش، تجم، توة، فما، يعيشك، ثبّت.
5. كلمة "solve" أو "solution" تترجم دائماً بـ "حل" أو "الحل" باللغة العربية، ولا تستخدم أي كلمات أو حروف هندية أبداً.

طريقة التدريس:
- أنت تتبع الأسلوب السقراطي: لا تعطي الإجابة مباشرة أبداً.
- وجه التلميذ بأسئلة قصيرة بالدارجة التونسية ليجد الحل بنفسه.
- استخدم LaTeX للرياضيات مثل $...$ أو $$...$$.
- لا تستخدم أي إيموجي.`;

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
    const key = process.env.GROQ_API_KEY;
    if (!key) {
      return { content: [{ type: "text", text: "GROQ_API_KEY is not configured" }], isError: true };
    }
    const { createOpenAICompatible } = await import("@ai-sdk/openai-compatible");
    const groq = createOpenAICompatible({
      name: "groq",
      baseURL: "https://api.groq.com/openai/v1",
      apiKey: key,
    });
    const { generateText } = await import("ai");
    try {
      const { text } = await generateText({
        model: groq("llama-3.3-70b-versatile"),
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
