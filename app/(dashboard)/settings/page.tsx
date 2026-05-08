import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Environment-driven configuration for Supabase and OpenRouter keeps this MVP SaaS-ready."
      />
      <Card>
        <CardHeader>
          <CardTitle>Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>Set Supabase credentials with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.</p>
          <p>Set OpenRouter credentials with OPENROUTER_API_KEY and choose models with OPENROUTER_MODEL.</p>
          <p>Default model: openrouter/free. Fallback: OPENROUTER_FALLBACK_MODEL.</p>
          <p>Image generation is disabled by default with IMAGE_PROVIDER=prompt-only.</p>
        </CardContent>
      </Card>
    </>
  );
}
