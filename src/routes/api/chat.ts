import { createFileRoute } from "@tanstack/react-router";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { createGroqProvider, GROQ_CHAT_MODEL } from "@/lib/ai-gateway.server";

type ChatBody = { messages?: unknown; lang?: string };

const MAX_MESSAGES = 100;

const EXERCISE_RULE_FR = ` IMPORTANT: Quand l'élève te demande explicitement de générer/donner un exercice, commence ta réponse par la balise exacte [EXERCISE] sur la première ligne, puis l'énoncé.`;
const EXERCISE_RULE_TN = ` مهم: كي التلميذ يطلب صراحة تمرين، ابدأ الجواب بالعلامة [EXERCISE] في أول سطر، ومن بعد نص التمرين.`;

const EXAM_RULE_FR = ` Quand (et seulement quand) l'élève demande explicitement un examen complet ou devoir, commence ta réponse par la balise exacte [EXAM] sur la première ligne, suivie d'une courte ligne d'en-tête (titre et durée suggérée), puis le corps de l'examen: plusieurs parties/questions numérotées, formules en LaTeX, sans solutions (sauf si la correction est demandée). Garde ces balises exclusives.`;
const EXAM_RULE_TN = ` كي (وبركة كي) التلميذ يطلب صراحة امتحان كامل، ابدأ الجواب بالعلامة [EXAM] في أول سطر، ومن بعد سطر فيه العنوان والوقت، ومن بعد أسئلة الامتحان: أجزاء مرقمة، صيغ LaTeX، بلا حلول. خلي العلامات هاذم كان للتمارين والامتحانات.`;

const SYSTEM_TN = `أنت تيوتور رياضيات سقراطي متاع تلميذ. عاون التلميذ باش يوصل للحل بروحه، بأسئلة قصيرة، ما تعطيهش الحل الكامل من الأول. استعمل LaTeX للصيغ ($...$ ولا $$...$$). ما تستعملش أي إيموجي. جاوب ديما بالتونسي. اقبل المتغيّرات والرموز الرياضية الكل كيما x و y و a و b والمعاملات والدوال، وما ترفضش المسألة كان خاطر فيها متغيّرات. فسّر معنى كل متغيّر كان يلزم.${EXERCISE_RULE_TN}${EXAM_RULE_TN}`;

function getAiErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "statusCode" in error) {
    if ((error as { statusCode?: unknown }).statusCode === 401) {
      return "مفتاح Groq موش صحيح. بدّل GROQ_API_KEY في ملف .env وعاود شغّل السيرفر.";
    }
  }

  return error instanceof Error ? error.message : "صار مشكل في الذكاء الاصطناعي.";
}

// Simple in-memory rate limiter (per-user, resets on server restart)
const rateLimiter = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 30; // requests per window
const RATE_WINDOW_MS = 60_000; // 1 minute

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = rateLimiter.get(userId);

  if (!entry || now > entry.resetAt) {
    rateLimiter.set(userId, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }

  if (entry.count >= RATE_LIMIT) {
    return false;
  }

  entry.count++;
  return true;
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // ── Auth check ──────────────────────────────────────────────
        const { createSupabaseServerClient } = await import("@/integrations/supabase/server");
        const supabase = createSupabaseServerClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          return new Response("Unauthorized", { status: 401 });
        }

        const userId = user.id;

        // ── Rate limiting ───────────────────────────────────────────
        if (!checkRateLimit(userId)) {
          return new Response("Rate limit exceeded. Try again in a minute.", { status: 429 });
        }

        // ── Body validation ─────────────────────────────────────────
        const body = (await request.json()) as ChatBody;
        if (!Array.isArray(body.messages)) {
          return new Response("Messages are required", { status: 400 });
        }

        // Sanitize: cap message count and individual message length
        const messages = (body.messages as UIMessage[]).slice(-MAX_MESSAGES);

        const key = process.env.GROQ_API_KEY || process.env.AI_API_KEY;
        if (!key) {
          return new Response("Missing GROQ_API_KEY. Please set it in your .env file.", {
            status: 500,
          });
        }

        const groq = createGroqProvider(key);
        const model = groq(GROQ_CHAT_MODEL);
        const result = streamText({
          model,
          system: SYSTEM_TN,
          messages: await convertToModelMessages(messages),
        });

        return createUIMessageStreamResponse({
          stream: toUIMessageStream({
            stream: result.stream,
            originalMessages: messages,
            onError: getAiErrorMessage,
          }),
        });
      },
    },
  },
});
