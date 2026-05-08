import { redirect } from "next/navigation";
import { DashboardNav } from "@/components/dashboard/nav";
import { SetupRequired } from "@/components/setup-required";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return <SetupRequired />;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-background md:flex">
      <div className="md:sticky md:top-0 md:h-screen">
        <DashboardNav />
      </div>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
