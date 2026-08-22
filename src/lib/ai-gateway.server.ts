import { createGroq, type GroqProvider } from "@ai-sdk/groq";

export const GROQ_CHAT_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

export function createGroqProvider(apiKey: string): GroqProvider {
  return createGroq({ apiKey });
}
