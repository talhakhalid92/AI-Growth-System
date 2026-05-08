import { NextResponse } from "next/server";
import {
  buildPrompt,
  generateWithOpenRouter,
  getMaxTokens,
  sanitizeGenerationRequest,
  toOutputPreview,
  type AiGenerationRequest,
} from "@/lib/ai";
import { formatSupabaseError, isMissingSupabaseTableError, MIGRATION_REQUIRED_MESSAGE } from "@/lib/supabase/errors";
import { createClient } from "@/lib/supabase/server";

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

    const body = sanitizeGenerationRequest((await request.json()) as AiGenerationRequest);
    const prompt = buildPrompt(body);
    const { content, model } = await generateWithOpenRouter([
      {
        role: "system",
        content:
          "You create concise, premium direct-response growth assets for agencies. Avoid fluff. Use clear headings and concrete examples.",
      },
      { role: "user", content: prompt },
    ], getMaxTokens(body.kind));

    const insert = {
      user_id: user.id,
      client_profile_id: body.clientProfileId || null,
      type: body.kind,
      prompt,
      output: { content, model },
      preview: toOutputPreview(content),
    };

    const { data, error } = await supabase.from("generated_outputs").insert(insert).select("*").single();
    if (error) {
      if (isMissingSupabaseTableError(error)) {
        return NextResponse.json({
          output: content,
          model,
          saved: null,
          warning: MIGRATION_REQUIRED_MESSAGE,
        });
      }

      return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
    }

    return NextResponse.json({ output: content, model, saved: data });
  } catch (error) {
    return NextResponse.json({ error: formatSupabaseError(error) }, { status: 500 });
  }
}
