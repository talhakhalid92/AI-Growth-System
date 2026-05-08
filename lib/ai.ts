import { previewText } from "@/lib/utils";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const DEFAULT_OPENROUTER_MODEL = "openrouter/free";
const DEFAULT_OPENROUTER_FALLBACK_MODEL = "qwen/qwen3-coder:free";
const FREE_MODELS_ROUTER = "openrouter/free";
const DEFAULT_MAX_TOKENS = 1200;
const MAX_OPENROUTER_TOKENS = 1499;
const MAX_FIELD_CHARS = 1800;
const MAX_PROFILE_FIELD_CHARS = 1200;

export type AiGenerationKind = "content" | "outreach" | "website_audit" | "lead_magnet";

export type AiGenerationRequest = {
  kind: AiGenerationKind;
  clientProfileId?: string | null;
  profile?: Record<string, unknown> | null;
  fields: Record<string, string | number | null | undefined>;
};

type OpenRouterMessage = {
  role: "system" | "user";
  content: string;
};

const maxTokensByKind: Record<AiGenerationKind, number> = {
  content: 1200,
  outreach: 900,
  website_audit: 1499,
  lead_magnet: 1499,
};

function trimToLimit(value: unknown, limit: number) {
  if (value === undefined || value === null) return "";
  return String(value).trim().replace(/\s+/g, " ").slice(0, limit);
}

export function getMaxTokens(kind: AiGenerationKind) {
  return maxTokensByKind[kind] || DEFAULT_MAX_TOKENS;
}

export function sanitizeGenerationRequest(request: AiGenerationRequest): AiGenerationRequest {
  return {
    kind: request.kind,
    clientProfileId: trimToLimit(request.clientProfileId, 120) || null,
    profile: request.profile
      ? Object.fromEntries(
          Object.entries(request.profile).map(([key, value]) => [
            key,
            trimToLimit(value, MAX_PROFILE_FIELD_CHARS),
          ]),
        )
      : null,
    fields: Object.fromEntries(
      Object.entries(request.fields || {}).map(([key, value]) => [
        key,
        typeof value === "number" ? value : trimToLimit(value, MAX_FIELD_CHARS),
      ]),
    ),
  };
}

function stringifyProfile(profile?: Record<string, unknown> | null) {
  if (!profile) return "No saved client profile was selected.";
  return Object.entries(profile)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");
}

export function buildPrompt(request: AiGenerationRequest) {
  const safeRequest = sanitizeGenerationRequest(request);
  const profileText = stringifyProfile(safeRequest.profile);
  const fieldsText = Object.entries(safeRequest.fields)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n");

  const isLinkedInCarousel =
    safeRequest.kind === "content" &&
    String(safeRequest.fields.platform || "").toLowerCase().includes("linkedin") &&
    /carousel|slide/i.test(`${safeRequest.fields.topic || ""} ${safeRequest.fields.goal || ""}`);

  const instructions: Record<AiGenerationKind, string> = {
    content:
      `Generate growth content with hooks, full post copy, CTA, hashtags, and an optional carousel outline when it fits the platform.${
        isLinkedInCarousel
          ? ` For LinkedIn carousel content, return the carousel section in this clean JSON shape:
[
  {
    "slide": 1,
    "headline": "",
    "copy": "",
    "visual": "",
    "imagePrompt": ""
  }
]`
          : ""
      }`,
    outreach:
      "Generate outreach copy with one initial message, three follow-ups, subject lines when the channel is email, and personalization placeholders.",
    website_audit:
      "Generate a practical conversion audit with hero suggestion, CTA improvement, trust elements, SEO suggestions, conversion issues, and landing page copy improvements.",
    lead_magnet:
      "Generate lead magnet title ideas, landing page copy, an email capture CTA, and a five-email nurture sequence.",
  };

  return `You are GrowthOS AI, a senior agency growth strategist. Return concise, high-quality structured Markdown.

Task:
${instructions[safeRequest.kind]}

Client profile:
${profileText}

Inputs:
${fieldsText}

Make the output specific, ready to use, and suitable for an internal agency dashboard.`;
}

function parseOpenRouterError(errorText: string) {
  const lower = errorText.toLowerCase();
  if (lower.includes("no endpoints found")) {
    return "no_endpoints_found";
  }

  if (
    lower.includes("insufficient") ||
    lower.includes("credit") ||
    lower.includes("quota") ||
    lower.includes("402")
  ) {
    return "OpenRouter could not complete this request because the account has insufficient credits or quota. Add credits, switch to a free model, or reduce the output size.";
  }

  try {
    const parsed = JSON.parse(errorText);
    return parsed?.error?.message || parsed?.message || errorText;
  } catch {
    return errorText;
  }
}

export async function generateWithOpenRouter(messages: OpenRouterMessage[], maxTokens = DEFAULT_MAX_TOKENS) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured.");
  }

  const primaryModel = process.env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL;
  const fallbackModel = process.env.OPENROUTER_FALLBACK_MODEL;
  const models = Array.from(
    new Set([primaryModel, fallbackModel, DEFAULT_OPENROUTER_FALLBACK_MODEL, FREE_MODELS_ROUTER].filter(Boolean)),
  ) as string[];
  let lastError = "";
  let sawUnavailableModel = false;
  let sawEmptyResponse = false;
  const safeMaxTokens = Math.min(Math.max(maxTokens || DEFAULT_MAX_TOKENS, 1), MAX_OPENROUTER_TOKENS);

  for (const model of models) {
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        "X-Title": "GrowthOS AI",
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: safeMaxTokens,
        temperature: 0.7,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      const content = String(data?.choices?.[0]?.message?.content || "").trim();
      if (!content) {
        sawEmptyResponse = true;
        console.warn("OpenRouter returned an empty response; trying next fallback model.", {
          model,
          choiceCount: data?.choices?.length || 0,
          finishReason: data?.choices?.[0]?.finish_reason,
          maxTokens: safeMaxTokens,
        });
        continue;
      }
      return { content: String(content), model };
    }

    lastError = parseOpenRouterError(await response.text());
    if (lastError === "no_endpoints_found") {
      sawUnavailableModel = true;
    }
    console.warn("OpenRouter model request failed; trying next fallback model.", {
      model,
      status: response.status,
      error: lastError,
    });
  }

  if (sawEmptyResponse) {
    throw new Error("AI returned an empty response. Please try again or change the model.");
  }

  if (sawUnavailableModel && lastError === "no_endpoints_found") {
    throw new Error("The selected AI model is unavailable. Please change OPENROUTER_MODEL in .env.local.");
  }

  throw new Error(lastError || "OpenRouter request failed.");
}

export function toOutputPreview(output: string) {
  return previewText(output.replace(/[#*_>`-]/g, " "), 220);
}
