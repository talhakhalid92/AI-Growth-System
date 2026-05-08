import { PageHeader } from "@/components/dashboard/page-header";
import { LeadsManager } from "@/components/leads/leads-manager";
import { createClient } from "@/lib/supabase/server";
import type { Lead } from "@/lib/types";

export default async function LeadsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: false });

  return (
    <>
      <PageHeader title="CRM / Leads" description="Manage prospects and track their pipeline status." />
      <LeadsManager initialLeads={(data || []) as Lead[]} />
    </>
  );
}
