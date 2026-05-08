import { AiGeneratorForm } from "@/components/ai/ai-generator-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { createClient } from "@/lib/supabase/server";
import type { ClientProfile } from "@/lib/types";

export default async function ContentPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("client_profiles").select("*").order("business_name");

  return (
    <>
      <PageHeader
        title="AI Content Generator"
        description="Generate platform-ready posts with hooks, copy, CTAs, hashtags, and carousel outlines."
      />
      <AiGeneratorForm kind="content" title="Content Brief" profiles={(data || []) as ClientProfile[]} />
    </>
  );
}
