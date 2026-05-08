"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SetupRequired } from "@/components/setup-required";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/browser";
import { formatSupabaseError } from "@/lib/supabase/errors";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabaseConfigured = isSupabaseConfigured();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!supabaseConfigured) {
      toast.error("Add Supabase environment variables first.");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const result =
      mode === "login"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
    setLoading(false);

    if (result.error) {
      toast.error(formatSupabaseError(result.error));
      return;
    }

    toast.success(mode === "login" ? "Welcome back" : "Account created");
    const nextPath = new URLSearchParams(window.location.search).get("next");
    router.push(nextPath || "/dashboard");
    router.refresh();
  }

  return (
    !supabaseConfigured ? (
      <SetupRequired />
    ) : (
    <main className="grid min-h-screen place-items-center bg-background p-4">
      <Card className="w-full max-w-md agency-surface">
        <CardHeader>
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-5 w-5" />
          </div>
          <CardTitle className="text-2xl">GrowthOS AI</CardTitle>
          <CardDescription>Sign in to generate, save, and manage agency growth assets.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
            <Button className="w-full" disabled={loading}>
              {loading ? "Working..." : mode === "login" ? "Log in" : "Create account"}
            </Button>
          </form>
          <Button
            className="mt-3 w-full"
            variant="ghost"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
          >
            {mode === "login" ? "Need an account? Sign up" : "Already have an account? Log in"}
          </Button>
        </CardContent>
      </Card>
    </main>
    )
  );
}
