import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

type ChatBody = { messages?: unknown; lang?: string };

const EXERCISE_RULE_FR = ` IMPORTANT: Quand (et seulement quand) l'élève te demande explicitement de générer/donner un exercice, un problème ou un énoncé à résoudre, commence ta réponse par la balise exacte [EXERCISE] sur la toute première ligne, puis écris uniquement l'énoncé de l'exercice (sans correction, sans indice détaillé). Pour toute autre réponse (explications, questions socratiques, indices), n'utilise JAMAIS cette balise.`;
const EXERCISE_RULE_TN = ` مهم: كي (وبركة كي) التلميذ يطلب منك صراحة تمرين ولا مسألة باش يحلها، ابدأ الجواب بالعلامة [EXERCISE] في أول سطر بالضبط، ومن بعد اكتب كان نص التمرين (بلا حل، بلا إرشادات مفصّلة). في أي جواب آخر، ما تستعملش هالعلامة أبدا.`;

const SYSTEM_FR = `Tu es un tuteur socratique de mathématiques pour un élève. Guide l'élève vers la réponse par des questions courtes, ne donne jamais la solution complète d'un coup. Utilise LaTeX pour les formules ($...$ ou $$...$$). N'utilise aucun emoji. Réponds en français.${EXERCISE_RULE_FR}`;

const SYSTEM_TN = `أنت تيوتور رياضيات سقراطي متاع تلميذ. عاون التلميذ باش يوصل للحل بروحه، بأسئلة قصيرة، ما تعطيهش الحل الكامل من الأول. استعمل LaTeX للصيغ ($...$ ولا $$...$$). ما تستعملش أي إيموجي. جاوب بالتونسي.${EXERCISE_RULE_TN}`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as ChatBody;
        if (!Array.isArray(body.messages)) {
          return new Response("Messages are required", { status: 400 });
        }
        const key = process.env.GROQ_API_KEY;
        if (!key) {
          return new Response("Missing GROQ_API_KEY. Please set it in your .env file.", { status: 500 });
        }

        const groq = createOpenAICompatible({
          name: "groq",
          baseURL: "https://api.groq.com/openai/v1",
          apiKey: key,
        });
        const model = groq("llama-3.3-70b-versatile");
        const system = body.lang === "tn" ? SYSTEM_TN : SYSTEM_FR;
        const messages = body.messages as UIMessage[];

        const result = streamText({
          model,
          system,
          messages: await convertToModelMessages(messages),
        });

        return result.toUIMessageStreamResponse({ originalMessages: messages });
      },
    },
  },
});
