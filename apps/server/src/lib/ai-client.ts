/**
 * Multi-provider AI client for VibeVerse.
 *
 * Controlled by a single env var:
 *   AI_PROVIDER=openai   → uses OPENAI_API_KEY   (default)
 *   AI_PROVIDER=groq     → uses GROQ_API_KEY
 *   AI_PROVIDER=gemini   → uses GEMINI_API_KEY
 *
 * Clients are instantiated lazily the first time they are used so that a
 * missing key never crashes the server at startup.
 */

import type OpenAI from "openai";
import type { Groq } from "groq-sdk";
import type { GoogleGenerativeAI } from "@google/generative-ai";

// ─── PROVIDER TYPE ────────────────────────────────────────────────────────────

type AIProvider = "openai" | "groq" | "gemini";

function getProvider(): AIProvider {
  const raw = (process.env.AI_PROVIDER ?? "openai").toLowerCase();
  if (raw === "groq" || raw === "gemini" || raw === "openai") return raw;
  console.warn(`[AI] Unknown AI_PROVIDER="${raw}", falling back to openai`);
  return "openai";
}

// ─── LAZY CLIENT SINGLETONS ──────────────────────────────────────────────────

let _openai: OpenAI | null = null;
let _groq: Groq | null = null;
let _gemini: GoogleGenerativeAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!_openai) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error("[AI] OPENAI_API_KEY is not set in .env");
    // Dynamic require so the import never runs at module-load time
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { default: OpenAILib } = require("openai");
    _openai = new OpenAILib({ apiKey: key }) as OpenAI;
  }
  return _openai!;
}

function getGroqClient(): Groq {
  if (!_groq) {
    const key = process.env.GROQ_API_KEY;
    if (!key) throw new Error("[AI] GROQ_API_KEY is not set in .env");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Groq: GroqLib } = require("groq-sdk");
    _groq = new GroqLib({ apiKey: key }) as Groq;
  }
  return _groq!;
}

function getGeminiClient(): GoogleGenerativeAI {
  if (!_gemini) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("[AI] GEMINI_API_KEY is not set in .env");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { GoogleGenerativeAI: GeminiLib } = require("@google/generative-ai");
    _gemini = new GeminiLib(key) as GoogleGenerativeAI;
  }
  return _gemini!;
}

// ─── MODEL NAMES ─────────────────────────────────────────────────────────────

function getModelName(provider: AIProvider): string {
  switch (provider) {
    case "openai":
      return process.env.OPENAI_MODEL ?? "gpt-4o-mini";
    case "groq":
      return process.env.GROQ_MODEL ?? "llama3-8b-8192";
    case "gemini":
      return process.env.GEMINI_MODEL ?? "gemini-1.5-flash";
  }
}

// ─── CORE: generateJSON ───────────────────────────────────────────────────────

export async function generateJSON<T>(prompt: string): Promise<T> {
  const provider = getProvider();
  const model = getModelName(provider);

  console.log(`[AI] generateJSON via ${provider} (${model})`);

  switch (provider) {
    case "openai": {
      const client = getOpenAIClient();
      const res = await client.chat.completions.create({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.8,
        max_tokens: 1000,
        response_format: { type: "json_object" },
      });
      const content = res.choices[0]?.message?.content;
      if (!content) throw new Error("[AI] OpenAI returned empty response");
      return JSON.parse(content) as T;
    }

    case "groq": {
      const client = getGroqClient();
      const res = await client.chat.completions.create({
        model,
        messages: [
          {
            role: "system",
            content:
              "You are a helpful assistant. Always respond with valid JSON only. No markdown, no explanation — just the raw JSON object.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.8,
        max_tokens: 1000,
        response_format: { type: "json_object" },
      });
      const content = res.choices[0]?.message?.content;
      if (!content) throw new Error("[AI] Groq returned empty response");
      return JSON.parse(content) as T;
    }

    case "gemini": {
      const client = getGeminiClient();
      const genModel = client.getGenerativeModel({ model });
      const fullPrompt = `${prompt}\n\nIMPORTANT: Respond with valid JSON only. No markdown fences, no explanation.`;
      const res = await genModel.generateContent(fullPrompt);
      const text = res.response.text().trim();
      // Strip any accidental ```json fences Gemini sometimes adds
      const clean = text.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
      return JSON.parse(clean) as T;
    }
  }
}

// ─── CORE: generateText ───────────────────────────────────────────────────────

export async function generateText(
  prompt: string,
  maxTokens = 100
): Promise<string> {
  const provider = getProvider();
  const model = getModelName(provider);

  console.log(`[AI] generateText via ${provider} (${model})`);

  switch (provider) {
    case "openai": {
      const client = getOpenAIClient();
      const res = await client.chat.completions.create({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.9,
        max_tokens: maxTokens,
      });
      return res.choices[0]?.message?.content?.trim() ?? "";
    }

    case "groq": {
      const client = getGroqClient();
      const res = await client.chat.completions.create({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.9,
        max_tokens: maxTokens,
      });
      return res.choices[0]?.message?.content?.trim() ?? "";
    }

    case "gemini": {
      const client = getGeminiClient();
      const genModel = client.getGenerativeModel({ model });
      const res = await genModel.generateContent(prompt);
      return res.response.text().trim();
    }
  }
}
