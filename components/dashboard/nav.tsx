"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Archive,
  BarChart3,
  FileText,
  Home,
  Images,
  LogOut,
  Magnet,
  MessageSquare,
  SearchCheck,
  Settings,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/clients", label: "Clients", icon: Users },
  { href: "/dashboard/content", label: "Content", icon: FileText },
  { href: "/dashboard/images", label: "Images", icon: Images },
  { href: "/dashboard/outreach", label: "Outreach", icon: MessageSquare },
  { href: "/dashboard/audit", label: "Website Audit", icon: SearchCheck },
  { href: "/dashboard/lead-magnet", label: "Lead Magnet", icon: Magnet },
  { href: "/dashboard/leads", label: "CRM / Leads", icon: BarChart3 },
  { href: "/dashboard/outputs", label: "Saved Outputs", icon: Archive },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function DashboardNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <aside className="flex min-h-screen w-full flex-col border-r bg-card/80 px-3 py-4 md:w-72">
      <div className="mb-8 px-3">
        <p className="text-xl font-bold tracking-normal">GrowthOS AI</p>
        <p className="mt-1 text-xs text-muted-foreground">Agency growth command center</p>
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground",
                active && "bg-secondary text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <Button
        variant="ghost"
        className="justify-start"
        onClick={async () => {
          await createClient().auth.signOut();
          router.push("/login");
          router.refresh();
        }}
      >
        <LogOut className="h-4 w-4" />
        Sign out
      </Button>
    </aside>
  );
}
