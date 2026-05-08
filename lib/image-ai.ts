const DEFAULT_SLIDE_COUNT = 6;
const MAX_SLIDE_COUNT = 10;

export type ImageAiProvider = "prompt-only" | "openai" | "openrouter-image";

export type CarouselRequest = {
  topic?: string;
  audience?: string;
  goal?: string;
  platform?: string;
  tone?: string;
  brandStyle?: string;
  slideCount?: number;
  provider?: ImageAiProvider;
  sourceContent?: string;
};

export type CarouselSlide = {
  slideNumber: number;
  headline: string;
  body: string;
  visualDirection: string;
  imagePrompt: string;
  layout: string;
  colors: string;
  icons: string;
  typography: string;
};

export type CarouselPlan = {
  provider: ImageAiProvider;
  imageGenerationEnabled: boolean;
  title: string;
  canvaDirection: string;
  figmaDirection: string;
  slides: CarouselSlide[];
};

function trimToLimit(value: unknown, limit: number) {
  return String(value || "").trim().replace(/\s+/g, " ").slice(0, limit);
}

export function sanitizeCarouselRequest(request: CarouselRequest): CarouselRequest {
  const slideCount = Math.min(
    Math.max(Number(request.slideCount || DEFAULT_SLIDE_COUNT), 1),
    MAX_SLIDE_COUNT,
  );

  return {
    topic: trimToLimit(request.topic, 500),
    audience: trimToLimit(request.audience, 400),
    goal: trimToLimit(request.goal, 300),
    platform: trimToLimit(request.platform || "LinkedIn", 80),
    tone: trimToLimit(request.tone || "Professional", 120),
    brandStyle: trimToLimit(request.brandStyle, 500),
    sourceContent: trimToLimit(request.sourceContent, 8000),
    slideCount,
    provider: request.provider || "prompt-only",
  };
}

export function buildCarouselPrompt(request: CarouselRequest) {
  const safe = sanitizeCarouselRequest(request);

  return `Create a professional social media carousel plan using text only. Image generation is disabled.

Return valid JSON only. No Markdown fences.

Schema:
{
  "title": "string",
  "canvaDirection": "string",
  "figmaDirection": "string",
  "slides": [
    {
      "slideNumber": 1,
      "headline": "string",
      "body": "string",
      "visualDirection": "string",
      "imagePrompt": "string",
      "layout": "string",
      "colors": "string",
      "icons": "string",
      "typography": "string"
    }
  ]
}

Requirements:
- Generate exactly ${safe.slideCount} slides.
- If source content is provided, extract and preserve its slide structure before improving it.
- Each slide needs concise slide copy, a professional image prompt, and practical Canva/Figma build instructions.
- Each slide must include visualDirection, imagePrompt, layout, colors, icons, and typography.
- Use specific layout, color, icon, and typography guidance for every slide.
- Do not request or imply that an image API should be called.
- Keep it useful for an agency designer to build manually in Canva or Figma.

Inputs:
Topic: ${safe.topic}
Target audience: ${safe.audience}
Goal: ${safe.goal}
Platform: ${safe.platform}
Tone: ${safe.tone}
Brand style: ${safe.brandStyle || "Premium, modern, clean agency style"}

Source content to convert, if any:
${safe.sourceContent || "No source content provided."}`;
}

function extractJson(text: string) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const candidate = fenced || trimmed;
  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return candidate.slice(firstBrace, lastBrace + 1);
  }
  return candidate;
}

export function parseCarouselPlan(raw: string, provider: ImageAiProvider): CarouselPlan {
  const parsed = JSON.parse(extractJson(raw)) as Omit<CarouselPlan, "provider" | "imageGenerationEnabled">;
  const slides = Array.isArray(parsed.slides)
    ? parsed.slides.map((slide, index) => ({
        slideNumber: Number(slide.slideNumber || (slide as unknown as { slide?: number }).slide || index + 1),
        headline: String(slide.headline || ""),
        body: String(slide.body || (slide as unknown as { copy?: string }).copy || ""),
        visualDirection: String(
          slide.visualDirection || (slide as unknown as { visual?: string }).visual || slide.layout || "",
        ),
        imagePrompt: String(slide.imagePrompt || ""),
        layout: String(slide.layout || slide.visualDirection || ""),
        colors: String(slide.colors || ""),
        icons: String(slide.icons || ""),
        typography: String(slide.typography || ""),
      }))
    : [];

  return {
    provider,
    imageGenerationEnabled: provider !== "prompt-only",
    title: parsed.title || "Carousel Plan",
    canvaDirection: parsed.canvaDirection || "",
    figmaDirection: parsed.figmaDirection || "",
    slides,
  };
}

export function looksLikeCarouselContent(content: string) {
  const lower = content.toLowerCase();
  return (
    lower.includes("carousel") ||
    lower.includes("slide") ||
    /\|\s*slide\s*\|.*\|\s*(visual|headline)/i.test(content) ||
    /\b\d+[\).\-\s]+(slide|headline|hook)\b/i.test(content) ||
    /"slide"\s*:\s*\d+/i.test(content)
  );
}
