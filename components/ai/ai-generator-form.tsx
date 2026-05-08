"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton } from "@/components/copy-button";
import { Field } from "@/components/forms/field";
import { looksLikeCarouselContent } from "@/lib/image-ai";
import { formatSupabaseError } from "@/lib/supabase/errors";
import type { AiGenerationKind } from "@/lib/ai";
import type { ClientProfile } from "@/lib/types";

type FieldSpec = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "number" | "select";
  options?: string[];
  required?: boolean;
};

const specs: Record<AiGenerationKind, FieldSpec[]> = {
  content: [
    { name: "platform", label: "Platform", type: "select", options: ["LinkedIn", "Facebook", "Email", "Blog", "Reel Script"], required: true },
    { name: "goal", label: "Goal", type: "select", options: ["awareness", "leads", "authority", "sales", "hiring"], required: true },
    { name: "tone", label: "Tone", required: true },
    { name: "topic", label: "Topic", type: "textarea", required: true },
    { name: "numberOfOutputs", label: "Number of outputs", type: "number", required: true },
  ],
  outreach: [
    { name: "targetCustomerType", label: "Target customer type", required: true },
    { name: "painPoint", label: "Pain point", type: "textarea", required: true },
    { name: "offer", label: "Offer", type: "textarea", required: true },
    { name: "channel", label: "Channel", type: "select", options: ["cold email", "LinkedIn DM", "WhatsApp", "follow-up"], required: true },
    { name: "tone", label: "Tone", required: true },
  ],
  website_audit: [
    { name: "websiteUrl", label: "Website URL", required: true },
    { name: "businessNiche", label: "Business niche", required: true },
    { name: "mainConversionGoal", label: "Main conversion goal", required: true },
  ],
  lead_magnet: [
    { name: "niche", label: "Niche", required: true },
    { name: "targetAudience", label: "Target audience", required: true },
    { name: "problem", label: "Problem", type: "textarea", required: true },
    { name: "offer", label: "Offer", type: "textarea", required: true },
  ],
};

export function AiGeneratorForm({
  kind,
  title,
  profiles,
}: {
  kind: AiGenerationKind;
  title: string;
  profiles?: ClientProfile[];
}) {
  const [clientProfileId, setClientProfileId] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");
  const [savedOutputId, setSavedOutputId] = useState<string | null>(null);
  const router = useRouter();
  const selectedProfile = useMemo(
    () => profiles?.find((profile) => profile.id === clientProfileId) || null,
    [clientProfileId, profiles],
  );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setOutput("");
    setSavedOutputId(null);
    const trimmedFields = Object.fromEntries(
      Object.entries(fields).map(([key, value]) => [key, value.trim()]),
    );
    const response = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, clientProfileId: clientProfileId || null, profile: selectedProfile, fields: trimmedFields }),
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      toast.error(formatSupabaseError(data.error || "Generation failed"));
      return;
    }

    setOutput(data.output);
    setSavedOutputId(data.saved?.id || null);
    if (data.warning) {
      toast.warning(data.warning);
      return;
    }

    toast.success("Generated and saved");
  }

  function openCarouselGenerator() {
    if (savedOutputId) {
      router.push(`/dashboard/images?sourceOutputId=${savedOutputId}`);
      return;
    }

    window.sessionStorage.setItem("growthos-carousel-source", output);
    router.push("/dashboard/images?source=temp");
  }

  const canGenerateCarousel = kind === "content" && output && looksLikeCarouselContent(output);

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            {profiles && (
              <Field label="Client profile">
                <Select value={clientProfileId || "none"} onValueChange={(value) => setClientProfileId(value === "none" ? "" : value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select profile" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No profile</SelectItem>
                    {profiles.map((profile) => (
                      <SelectItem key={profile.id} value={profile.id}>
                        {profile.business_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
            {specs[kind].map((field) => (
              <Field key={field.name} label={field.label}>
                {field.type === "select" ? (
                  <Select value={fields[field.name] || ""} onValueChange={(value) => setFields({ ...fields, [field.name]: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options?.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : field.type === "textarea" ? (
                  <Textarea
                    value={fields[field.name] || ""}
                    onChange={(event) => setFields({ ...fields, [field.name]: event.target.value })}
                    required={field.required}
                  />
                ) : (
                  <Input
                    type={field.type || "text"}
                    value={fields[field.name] || ""}
                    onChange={(event) => setFields({ ...fields, [field.name]: event.target.value })}
                    required={field.required}
                  />
                )}
              </Field>
            ))}
            <Button disabled={loading} className="w-full">
              <Sparkles className="h-4 w-4" />
              {loading ? "Generating..." : "Generate"}
            </Button>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle>Generated Output</CardTitle>
          <div className="flex flex-wrap gap-2">
            {canGenerateCarousel && (
              <Button type="button" variant="secondary" size="sm" onClick={openCarouselGenerator}>
                Generate Carousel
              </Button>
            )}
            {output && <CopyButton value={output} />}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="rounded-md border border-dashed p-8 text-sm text-muted-foreground">Generating a polished first draft...</div>
          ) : output ? (
            <pre className="whitespace-pre-wrap rounded-md bg-muted p-4 text-sm leading-6">{output}</pre>
          ) : (
            <div className="rounded-md border border-dashed p-8 text-sm text-muted-foreground">
              Your generated asset will appear here and save automatically.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
