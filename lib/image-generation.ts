export type VisualStylePreset =
  | "SaaS"
  | "Corporate"
  | "Futuristic"
  | "Minimal"
  | "Bold"
  | "Startup"
  | "Dark AI";

export type ImageGenerationProvider = "mock" | "openai" | "replicate" | "openrouter-image";

export type GenerateVisualRequest = {
  slideNumber: number;
  headline: string;
  copy: string;
  visualDirection: string;
  imagePrompt: string;
  stylePreset: VisualStylePreset;
  brandKit?: {
    colors?: string[];
    logoUrl?: string;
    fonts?: string[];
  };
};

export type GeneratedVisual = {
  provider: ImageGenerationProvider;
  imageUrl: string;
  prompt: string;
  isMock: boolean;
};

const presetDirections: Record<VisualStylePreset, string> = {
  SaaS: "clean SaaS dashboard aesthetic, soft depth, refined product-led growth visuals",
  Corporate: "polished enterprise consulting visual language, confident, trustworthy, executive-ready",
  Futuristic: "sleek AI-native visual system, luminous interface layers, advanced but practical",
  Minimal: "minimal composition, generous negative space, restrained premium details",
  Bold: "high-contrast social media composition, assertive shapes, strong focal point",
  Startup: "energetic startup brand style, modern gradients, crisp growth-oriented visuals",
  "Dark AI": "dark premium AI interface aesthetic, subtle glow, elegant neural and data motifs",
};

function escapeSvg(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&apos;",
    };
    return entities[char] || char;
  });
}

function getProvider(): ImageGenerationProvider {
  const configured = process.env.IMAGE_PROVIDER;
  if (configured === "openai" || configured === "replicate" || configured === "openrouter-image") {
    return configured;
  }
  return "mock";
}

export function buildOptimizedImagePrompt(request: GenerateVisualRequest) {
  const colors = request.brandKit?.colors?.filter(Boolean).join(", ");
  const fonts = request.brandKit?.fonts?.filter(Boolean).join(", ");

  return [
    "Create a modern, premium, social-media-ready LinkedIn carousel visual.",
    "Format: single carousel slide, landscape 3:2 composition, designed to support text overlays.",
    "Style:",
    presetDirections[request.stylePreset],
    "Visual direction:",
    request.visualDirection,
    "Image prompt seed:",
    request.imagePrompt,
    "Slide context:",
    `Slide ${request.slideNumber}. Headline: ${request.headline}. Copy: ${request.copy}.`,
    "Design requirements: premium agency quality, clean focal area, no tiny text, no distorted UI, consistent lighting, crisp composition, space for headline overlay.",
    colors ? `Brand colors to respect: ${colors}.` : "Use a consistent palette with teal, charcoal, white, and one warm accent.",
    fonts ? `Typography direction: ${fonts}.` : "Typography direction: modern sans-serif, bold headline-friendly spacing.",
    request.brandKit?.logoUrl ? "Reserve a clean corner area for future logo placement." : "Leave safe space for optional future logo placement.",
  ].join(" ");
}

function createMockVisual(request: GenerateVisualRequest, prompt: string): GeneratedVisual {
  const title = escapeSvg(request.headline || `Slide ${request.slideNumber}`);
  const style = escapeSvg(request.stylePreset);
  const visual = escapeSvg(request.visualDirection || request.imagePrompt || "Premium carousel visual");
  const dark = request.stylePreset === "Dark AI";
  const bg = dark ? "#10131c" : "#f7faf9";
  const ink = dark ? "#f6fbfb" : "#17202a";
  const accent = dark ? "#56d8c9" : "#1aa39a";
  const warm = dark ? "#f7c96b" : "#d89b2b";
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 1536 1024">
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${dark ? "#1b2233" : "#e8f4f2"}"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="24" stdDeviation="28" flood-opacity="0.18"/>
    </filter>
  </defs>
  <rect width="1536" height="1024" fill="url(#g)"/>
  <circle cx="1190" cy="210" r="180" fill="${accent}" opacity="0.14"/>
  <circle cx="1280" cy="770" r="260" fill="${warm}" opacity="0.12"/>
  <rect x="104" y="112" width="1328" height="800" rx="44" fill="${dark ? "#151b28" : "#ffffff"}" opacity="0.9" filter="url(#shadow)"/>
  <rect x="164" y="176" width="420" height="56" rx="28" fill="${accent}" opacity="0.18"/>
  <rect x="164" y="292" width="640" height="36" rx="18" fill="${ink}" opacity="0.15"/>
  <rect x="164" y="352" width="500" height="28" rx="14" fill="${ink}" opacity="0.1"/>
  <rect x="164" y="684" width="360" height="84" rx="24" fill="${accent}"/>
  <g transform="translate(870 262)">
    <rect width="420" height="420" rx="48" fill="${accent}" opacity="0.16"/>
    <path d="M84 278 C152 144 248 348 336 114" fill="none" stroke="${accent}" stroke-width="28" stroke-linecap="round"/>
    <circle cx="96" cy="284" r="34" fill="${warm}"/>
    <circle cx="342" cy="112" r="34" fill="${accent}"/>
    <rect x="118" y="96" width="178" height="42" rx="21" fill="${ink}" opacity="0.16"/>
    <rect x="92" y="332" width="256" height="36" rx="18" fill="${ink}" opacity="0.12"/>
  </g>
  <text x="164" y="220" fill="${accent}" font-family="Arial, sans-serif" font-size="28" font-weight="700">${style} visual</text>
  <text x="164" y="448" fill="${ink}" font-family="Arial, sans-serif" font-size="58" font-weight="800">${title.slice(0, 34)}</text>
  <text x="164" y="540" fill="${ink}" opacity="0.72" font-family="Arial, sans-serif" font-size="28">${visual.slice(0, 72)}</text>
  <text x="164" y="735" fill="#ffffff" font-family="Arial, sans-serif" font-size="28" font-weight="700">Mock generated visual</text>
</svg>`;

  return {
    provider: "mock",
    imageUrl: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`,
    prompt,
    isMock: true,
  };
}

async function generateOpenAiVisual(prompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured.");

  const response = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
      prompt,
      size: "1536x1024",
      quality: "medium",
      n: 1,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || "OpenAI image generation failed.");
  }

  const base64 = data?.data?.[0]?.b64_json;
  if (!base64) throw new Error("Image API returned an empty image.");
  return `data:image/png;base64,${base64}`;
}

export async function generateVisual(request: GenerateVisualRequest): Promise<GeneratedVisual> {
  const prompt = buildOptimizedImagePrompt(request);
  const provider = getProvider();

  if (provider === "openai" && process.env.OPENAI_API_KEY) {
    return {
      provider,
      imageUrl: await generateOpenAiVisual(prompt),
      prompt,
      isMock: false,
    };
  }

  // Replicate and OpenRouter image providers can plug in here later.
  return createMockVisual(request, prompt);
}
