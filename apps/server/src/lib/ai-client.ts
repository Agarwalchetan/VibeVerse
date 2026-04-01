/**
 * Multi-provider AI client for VibeVerse.
 *
 * Controlled by a single env var in root .env:
 *   AI_PROVIDER=openai   → uses OPENAI_API_KEY   (default)
 *   AI_PROVIDER=groq     → uses GROQ_API_KEY
 *   AI_PROVIDER=gemini   → uses GEMINI_API_KEY
 *
 * Optional model overrides:
 *   OPENAI_MODEL, GROQ_MODEL, GEMINI_MODEL
 *
 * Clients are instantiated lazily (first call) so a missing key
 * never crashes the server at startup.
 */

// ─── PROVIDER TYPE ────────────────────────────────────────────────────────────

type AIProvider = "openai" | "groq" | "gemini";

function getProvider(): AIProvider {
  const raw = (process.env.AI_PROVIDER ?? "openai").toLowerCase().trim();
  if (raw === "groq" || raw === "gemini" || raw === "openai") return raw;
  console.warn(`[AI] Unknown AI_PROVIDER="${raw}", falling back to openai`);
  return "openai";
}

function getModelName(provider: AIProvider): string {
  switch (provider) {
    case "openai":  return process.env.OPENAI_MODEL  ?? "gpt-4o-mini";
    case "groq":    return process.env.GROQ_MODEL    ?? "llama-3.1-8b-instant";
    case "gemini":  return process.env.GEMINI_MODEL  ?? "gemini-1.5-flash";
  }
}

// ─── LAZY SINGLETONS ─────────────────────────────────────────────────────────
// We use require() inside getter functions so SDK modules are never evaluated
// at startup — this prevents the OpenAI SDK from throwing when the key is
// missing or the server starts before .env is fully loaded.

/* eslint-disable @typescript-eslint/no-explicit-any */
let _openai: any = null;
let _groq: any   = null;
let _gemini: any = null;
/* eslint-enable @typescript-eslint/no-explicit-any */

function getOpenAIClient() {
  if (!_openai) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error("[AI] OPENAI_API_KEY is not set in .env");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("openai");
    const Ctor = mod.default ?? mod.OpenAI ?? mod;
    _openai = new Ctor({ apiKey: key });
  }
  return _openai;
}

function getGroqClient() {
  if (!_groq) {
    const key = process.env.GROQ_API_KEY;
    if (!key) throw new Error("[AI] GROQ_API_KEY is not set in .env");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("groq-sdk");
    const Ctor = mod.default ?? mod.Groq ?? mod;
    _groq = new Ctor({ apiKey: key });
  }
  return _groq;
}

function getGeminiClient() {
  if (!_gemini) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("[AI] GEMINI_API_KEY is not set in .env");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("@google/generative-ai");
    const Ctor = mod.default ?? mod.GoogleGenerativeAI ?? mod;
    _gemini = new Ctor(key);
  }
  return _gemini;
}

// ─── generateJSON ─────────────────────────────────────────────────────────────

export async function generateJSON<T>(prompt: string): Promise<T> {
  const provider = getProvider();
  const model = getModelName(provider);

  console.log(`[AI] generateJSON via ${provider} (${model})`);

  if (provider === "openai") {
    const client = getOpenAIClient();
    const res = await client.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.8,
      max_tokens: 1000,
      response_format: { type: "json_object" },
    });
    const content: string | undefined = res.choices[0]?.message?.content;
    if (!content) throw new Error("[AI] OpenAI returned empty response");
    return JSON.parse(content) as T;
  }

  if (provider === "groq") {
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
    const content: string | undefined = res.choices[0]?.message?.content;
    if (!content) throw new Error("[AI] Groq returned empty response");
    return JSON.parse(content) as T;
  }

  // ── gemini ──
  const client = getGeminiClient();
  const genModel = client.getGenerativeModel({ model });
  const fullPrompt = `${prompt}\n\nIMPORTANT: Respond with valid JSON only. No markdown fences, no explanation.`;
  const res = await genModel.generateContent(fullPrompt);
  const text: string = res.response.text().trim();
  // Strip any accidental ```json fences Gemini sometimes adds
  const clean = text.replace(/^```json\s*/i, "").replace(/```\s*$/m, "").trim();
  return JSON.parse(clean) as T;
}

// ─── generateText ─────────────────────────────────────────────────────────────

export async function generateText(
  prompt: string,
  maxTokens = 100
): Promise<string> {
  const provider = getProvider();
  const model = getModelName(provider);

  console.log(`[AI] generateText via ${provider} (${model})`);

  if (provider === "openai") {
    const client = getOpenAIClient();
    const res = await client.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.9,
      max_tokens: maxTokens,
    });
    return res.choices[0]?.message?.content?.trim() ?? "";
  }

  if (provider === "groq") {
    const client = getGroqClient();
    const res = await client.chat.completions.create({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.9,
      max_tokens: maxTokens,
    });
    return res.choices[0]?.message?.content?.trim() ?? "";
  }

  // ── gemini ──
  const client = getGeminiClient();
  const genModel = client.getGenerativeModel({ model });
  const res = await genModel.generateContent(prompt);
  return res.response.text().trim();
}
