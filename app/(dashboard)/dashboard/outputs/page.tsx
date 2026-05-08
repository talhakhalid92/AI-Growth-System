import { PageHeader } from "@/components/dashboard/page-header";
import { OutputsManager } from "@/components/outputs/outputs-manager";
import { createClient } from "@/lib/supabase/server";
import type { GeneratedOutput } from "@/lib/types";

export default async function OutputsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("generated_outputs")
    .select("*, client_profiles(business_name)")
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeader title="Saved Outputs" description="Copy, inspect, and delete generated AI assets." />
      <OutputsManager initialOutputs={(data || []) as GeneratedOutput[]} />
    </>
  );
}
