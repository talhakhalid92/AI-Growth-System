import { CarouselGenerator } from "@/components/carousel/carousel-generator";
import { PageHeader } from "@/components/dashboard/page-header";
import { createClient } from "@/lib/supabase/server";

function outputToText(output: unknown) {
  if (typeof output === "string") return output;
  if (output && typeof output === "object" && "content" in output) {
    return String((output as { content?: unknown }).content || "");
  }
  return output ? JSON.stringify(output, null, 2) : "";
}

export default async function ImagesPage({
  searchParams,
}: {
  searchParams: Promise<{ sourceOutputId?: string; source?: string }>;
}) {
  const params = await searchParams;
  let sourceContent = "";

  if (params.sourceOutputId) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("generated_outputs")
      .select("output")
      .eq("id", params.sourceOutputId)
      .single();
    sourceContent = outputToText(data?.output);
  }

  return (
    <>
      <PageHeader
        title="Image / Carousel Generator"
        description="Prompt-only image planning with editable slide cards, image prompts, and Canva/Figma direction."
      />
      <CarouselGenerator initialSourceContent={sourceContent} />
    </>
  );
}
