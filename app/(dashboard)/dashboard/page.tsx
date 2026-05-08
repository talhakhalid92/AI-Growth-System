import Link from "next/link";
import { Archive, BarChart3, FileText, Images, Magnet, MessageSquare, SearchCheck, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";

const modules = [
  { href: "/dashboard/content", title: "Content Generator", description: "Posts, hooks, CTAs, hashtags, and carousel outlines.", icon: FileText },
  { href: "/dashboard/images", title: "Image / Carousel Generator", description: "Slide copy, image prompts, and Canva/Figma design direction.", icon: Images },
  { href: "/dashboard/outreach", title: "Outreach Generator", description: "Cold email, DMs, WhatsApp, and follow-up sequences.", icon: MessageSquare },
  { href: "/dashboard/audit", title: "Website Audit", description: "Conversion, SEO, CTA, and trust improvement ideas.", icon: SearchCheck },
  { href: "/dashboard/lead-magnet", title: "Lead Magnet Generator", description: "Ideas, landing copy, capture CTA, and nurture emails.", icon: Magnet },
  { href: "/dashboard/leads", title: "CRM / Leads", description: "Track prospects from new lead to closed account.", icon: BarChart3 },
  { href: "/dashboard/outputs", title: "Saved Outputs", description: "Review, copy, and prune generated AI assets.", icon: Archive },
  { href: "/dashboard/clients", title: "Client Profiles", description: "Reusable brand context for sharper AI results.", icon: Users },
];

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Generate, save, and reuse growth assets across client profiles." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map((module) => {
          const Icon = module.icon;
          return (
            <Link key={module.href} href={module.href}>
              <Card className="h-full transition hover:-translate-y-0.5 hover:shadow-md">
                <CardHeader>
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-secondary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle>{module.title}</CardTitle>
                  <CardDescription>{module.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className="text-sm font-medium text-primary">Open module</span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </>
  );
}
