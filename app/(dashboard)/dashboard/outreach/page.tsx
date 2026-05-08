import { AiGeneratorForm } from "@/components/ai/ai-generator-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { createClient } from "@/lib/supabase/server";
import type { ClientProfile } from "@/lib/types";

export default async function OutreachPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("client_profiles").select("*").order("business_name");

  return (
    <>
      <PageHeader
        title="Outreach Generator"
        description="Create initial messages, follow-ups, subject lines, and personalization placeholders."
      />
      <AiGeneratorForm kind="outreach" title="Outreach Brief" profiles={(data || []) as ClientProfile[]} />
    </>
  );
}
