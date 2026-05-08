import { Database, KeyRound, Terminal } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function SetupRequired() {
  return (
    <main className="grid min-h-screen place-items-center bg-background p-4">
      <Card className="w-full max-w-2xl agency-surface">
        <CardHeader>
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Database className="h-5 w-5" />
          </div>
          <CardTitle className="text-2xl">Connect Supabase</CardTitle>
          <CardDescription>
            GrowthOS AI is built, but it needs Supabase environment variables before auth and dashboard data can run.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 text-sm">
          <div className="rounded-md border bg-card p-4">
            <div className="mb-2 flex items-center gap-2 font-medium">
              <KeyRound className="h-4 w-4" />
              Add `.env.local`
            </div>
            <pre className="overflow-x-auto rounded-md bg-muted p-3 text-xs leading-6">
{`NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
OPENROUTER_API_KEY=your_openrouter_key
OPENROUTER_MODEL=openrouter/free
OPENROUTER_FALLBACK_MODEL=qwen/qwen3-coder:free
IMAGE_PROVIDER=prompt-only
NEXT_PUBLIC_APP_URL=http://localhost:3001`}
            </pre>
          </div>
          <div className="rounded-md border bg-card p-4">
            <div className="mb-2 flex items-center gap-2 font-medium">
              <Terminal className="h-4 w-4" />
              Run the database migration
            </div>
            <p className="text-muted-foreground">
              In Supabase SQL Editor, run `supabase/migrations/001_initial_schema.sql`, then restart the dev server.
            </p>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
