import { NextResponse } from "next/server";
import { generateWithOpenRouter } from "@/lib/ai";
import {
  buildCarouselPrompt,
  parseCarouselPlan,
  sanitizeCarouselRequest,
  type ImageAiProvider,
  type CarouselRequest,
} from "@/lib/image-ai";
import { createClient } from "@/lib/supabase/server";
import { formatSupabaseError } from "@/lib/supabase/errors";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = sanitizeCarouselRequest((await request.json()) as CarouselRequest);
    const configuredProvider = process.env.IMAGE_PROVIDER as ImageAiProvider | undefined;
    const provider = body.provider || configuredProvider || "prompt-only";
    const prompt = buildCarouselPrompt(body);
    const { content, model } = await generateWithOpenRouter(
      [
        {
          role: "system",
          content:
            "You are a senior carousel strategist and visual design director. Return compact valid JSON only.",
        },
        { role: "user", content: prompt },
      ],
      1499,
    );

    try {
      return NextResponse.json({ plan: parseCarouselPlan(content, provider), model });
    } catch {
      return NextResponse.json({
        plan: {
          provider,
          imageGenerationEnabled: false,
          title: "Carousel Plan",
          canvaDirection: content,
          figmaDirection: content,
          slides: [],
        },
        model,
        warning: "The model returned unstructured text, so the full response is shown as design direction.",
      });
    }
  } catch (error) {
    return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
  }
}
