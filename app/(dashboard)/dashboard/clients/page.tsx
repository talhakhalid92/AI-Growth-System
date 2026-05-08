import { PageHeader } from "@/components/dashboard/page-header";
import { ClientProfileManager } from "@/components/clients/client-profile-manager";
import { createClient } from "@/lib/supabase/server";
import type { ClientProfile } from "@/lib/types";

export default async function ClientsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("client_profiles").select("*").order("created_at", { ascending: false });

  return (
    <>
      <PageHeader
        title="Client / Brand Profiles"
        description="Store reusable brand context so generators can produce sharper, more consistent assets."
      />
      <ClientProfileManager initialProfiles={(data || []) as ClientProfile[]} />
    </>
  );
}
