"use client";

import { useEffect, useState } from "react";
import { Download, ImageOff, LayoutTemplate, RefreshCw, Sparkles, Upload } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CopyButton } from "@/components/copy-button";
import { Field } from "@/components/forms/field";
import { formatSupabaseError } from "@/lib/supabase/errors";
import type { GeneratedVisual, VisualStylePreset } from "@/lib/image-generation";
import type { CarouselPlan, CarouselSlide } from "@/lib/image-ai";

const emptyForm = {
  topic: "",
  audience: "",
  goal: "",
  platform: "LinkedIn",
  tone: "Professional",
  brandStyle: "",
  slideCount: "6",
};

export function CarouselGenerator({ initialSourceContent }: { initialSourceContent?: string }) {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<CarouselPlan | null>(null);
  const [sourceContent, setSourceContent] = useState(initialSourceContent || "");
  const [stylePreset, setStylePreset] = useState<VisualStylePreset>("SaaS");
  const [visuals, setVisuals] = useState<Record<number, GeneratedVisual>>({});
  const [visualLoading, setVisualLoading] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const stored = window.sessionStorage.getItem("growthos-carousel-source");
    if (!initialSourceContent && stored) {
      setSourceContent(stored);
      window.sessionStorage.removeItem("growthos-carousel-source");
    }
  }, [initialSourceContent]);

  useEffect(() => {
    if (sourceContent) {
      void generatePlan(sourceContent);
    }
  }, [sourceContent]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    await generatePlan();
  }

  async function generatePlan(source = "") {
    setLoading(true);
    setPlan(null);

    const response = await fetch("/api/ai/carousel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()])),
        slideCount: Number(form.slideCount),
        provider: "prompt-only",
        sourceContent: source,
      }),
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      toast.error(formatSupabaseError(data.error || "Carousel generation failed"));
      return;
    }

    setPlan(data.plan);
    if (data.warning) toast.warning(data.warning);
    else toast.success("Carousel plan generated");
  }

  function updateSlide(index: number, patch: Partial<CarouselSlide>) {
    if (!plan) return;
    const slides = plan.slides.map((slide, slideIndex) =>
      slideIndex === index ? { ...slide, ...patch } : slide,
    );
    setPlan({ ...plan, slides });
  }

  function regeneratePrompt(index: number) {
    if (!plan) return;
    const slide = plan.slides[index];
    updateSlide(index, {
      imagePrompt: [
        `Professional social media carousel image for slide ${slide.slideNumber}.`,
        `Headline: ${slide.headline}.`,
        `Short copy: ${slide.body}.`,
        `Visual direction: ${slide.visualDirection || slide.layout}.`,
        `Style: ${form.brandStyle || "premium modern SaaS, clean agency design"}.`,
        "No text rendered inside the image unless used as simple design accents.",
      ].join(" "),
    });
    toast.success("Image prompt regenerated");
  }

  async function generateSlideVisual(slide: CarouselSlide) {
    setVisualLoading((state) => ({ ...state, [slide.slideNumber]: true }));
    const response = await fetch("/api/images/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slideNumber: slide.slideNumber,
        headline: slide.headline,
        copy: slide.body,
        visualDirection: slide.visualDirection,
        imagePrompt: slide.imagePrompt,
        stylePreset,
        brandKit: {
          colors: form.brandStyle ? [form.brandStyle] : undefined,
          fonts: ["modern sans-serif"],
        },
      }),
    });
    const data = await response.json();
    setVisualLoading((state) => ({ ...state, [slide.slideNumber]: false }));

    if (!response.ok) {
      toast.error(formatSupabaseError(data.error || "Image generation failed"));
      return;
    }

    setVisuals((state) => ({ ...state, [slide.slideNumber]: data.visual }));
    toast.success(data.visual?.isMock ? "Mock visual generated" : "Visual generated");
  }

  function downloadVisual(slide: CarouselSlide) {
    const visual = visuals[slide.slideNumber];
    if (!visual) return;
    const link = document.createElement("a");
    link.href = visual.imageUrl;
    link.download = `growthos-slide-${slide.slideNumber}.${visual.imageUrl.includes("svg") ? "svg" : "png"}`;
    link.click();
  }

  function replaceVisual(slideNumber: number, file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setVisuals((state) => ({
        ...state,
        [slideNumber]: {
          provider: "mock",
          imageUrl: String(reader.result),
          prompt: "User uploaded replacement image.",
          isMock: true,
        },
      }));
      toast.success("Visual replaced");
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <Card>
        <CardHeader>
          <div className="mb-2 flex items-center gap-2">
            <Badge className="bg-secondary text-secondary-foreground">
              <ImageOff className="mr-1 h-3 w-3" />
              Image generation disabled
            </Badge>
          </div>
          <CardTitle>Carousel Brief</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            <Field label="Topic">
              <Textarea value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} required />
            </Field>
            <Field label="Target audience">
              <Input value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })} required />
            </Field>
            <Field label="Goal">
              <Input value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })} required />
            </Field>
            <Field label="Platform">
              <Select value={form.platform} onValueChange={(platform) => setForm({ ...form, platform })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["LinkedIn", "Instagram", "Facebook", "X / Twitter"].map((platform) => (
                    <SelectItem key={platform} value={platform}>{platform}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Tone">
              <Input value={form.tone} onChange={(e) => setForm({ ...form, tone: e.target.value })} />
            </Field>
            <Field label="Brand style">
              <Textarea
                value={form.brandStyle}
                onChange={(e) => setForm({ ...form, brandStyle: e.target.value })}
                placeholder="Example: minimal, premium, teal accents, clean SaaS typography"
              />
            </Field>
            <Field label="Slides">
              <Input
                type="number"
                min={1}
                max={10}
                value={form.slideCount}
                onChange={(e) => setForm({ ...form, slideCount: e.target.value })}
              />
            </Field>
            <Field label="Visual style preset">
              <Select value={stylePreset} onValueChange={(value) => setStylePreset(value as VisualStylePreset)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["SaaS", "Corporate", "Futuristic", "Minimal", "Bold", "Startup", "Dark AI"].map((preset) => (
                    <SelectItem key={preset} value={preset}>{preset}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Button className="w-full" disabled={loading}>
              <Sparkles className="h-4 w-4" />
              {loading ? "Generating..." : "Generate carousel plan"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LayoutTemplate className="h-5 w-5" />
              Free Mode Output
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            No paid image generation is connected. This tool creates slide copy, professional image prompts, and Canva/Figma build direction using OpenRouter text models only.
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <Button type="button" disabled variant="secondary">
                Generate Images
              </Button>
              <span>Image generation uses mock mode unless IMAGE_PROVIDER and an image API key are configured.</span>
            </div>
          </CardContent>
        </Card>

        {loading && (
          <Card>
            <CardContent className="p-8 text-sm text-muted-foreground">Building slide copy and design prompts...</CardContent>
          </Card>
        )}

        {plan && (
          <>
            <Card>
              <CardHeader className="flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle>{plan.title}</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">Provider: {plan.provider}</p>
                </div>
                <Badge className="bg-secondary text-secondary-foreground">Prompt-only</Badge>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <DirectionBlock title="Canva design direction" value={plan.canvaDirection} />
                <DirectionBlock title="Figma design direction" value={plan.figmaDirection} />
              </CardContent>
            </Card>

            <div className="grid gap-4 2xl:grid-cols-2">
              {plan.slides.map((slide, index) => {
                const slideText = `${slide.headline}\n\n${slide.body}`;
                const visual = visuals[slide.slideNumber];
                const isGeneratingVisual = Boolean(visualLoading[slide.slideNumber]);
                const designDirection = [
                  `Visual direction: ${slide.visualDirection}`,
                  `Layout: ${slide.layout}`,
                  `Colors: ${slide.colors}`,
                  `Icons: ${slide.icons}`,
                  `Typography: ${slide.typography}`,
                ].join("\n");

                return (
                  <Card key={slide.slideNumber}>
                    <CardHeader>
                      <div className="group relative mb-3 aspect-[3/2] overflow-hidden rounded-md border bg-muted text-sm text-muted-foreground transition-all duration-300 hover:shadow-md">
                        {visual ? (
                          <img
                            src={visual.imageUrl}
                            alt={`Generated visual for slide ${slide.slideNumber}`}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center border border-dashed text-center">
                            <div>
                              <ImageOff className="mx-auto mb-2 h-6 w-6" />
                              Placeholder image card
                              <div className="mt-1 text-xs">Slide {slide.slideNumber}</div>
                            </div>
                          </div>
                        )}
                        {isGeneratingVisual && (
                          <div className="absolute inset-0 grid place-items-center bg-background/70 backdrop-blur-sm">
                            <div className="rounded-md border bg-card px-4 py-2 text-sm shadow-sm">
                              Generating visual...
                            </div>
                          </div>
                        )}
                      </div>
                      <CardTitle className="text-base">Slide {slide.slideNumber}: {slide.headline}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => generateSlideVisual(slide)}
                          disabled={isGeneratingVisual}
                        >
                          <Sparkles className="h-4 w-4" />
                          {visual ? "Regenerate image" : "Generate Visual"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => downloadVisual(slide)}
                          disabled={!visual}
                        >
                          <Download className="h-4 w-4" />
                          Download image
                        </Button>
                        <Button type="button" size="sm" variant="outline" asChild>
                          <label className="cursor-pointer">
                            <Upload className="h-4 w-4" />
                            Replace image
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(event) => replaceVisual(slide.slideNumber, event.target.files?.[0])}
                            />
                          </label>
                        </Button>
                      </div>
                      <EditableSection
                        title="Headline"
                        value={slide.headline}
                        onChange={(headline) => updateSlide(index, { headline })}
                      />
                      <EditableSection
                        title="Copy"
                        value={slide.body}
                        onChange={(body) => updateSlide(index, { body })}
                        multiline
                      />
                      <EditableSection
                        title="Visual direction"
                        value={slide.visualDirection}
                        onChange={(visualDirection) => updateSlide(index, { visualDirection })}
                        multiline
                      />
                      <EditableSection
                        title="Image prompt"
                        value={slide.imagePrompt}
                        onChange={(imagePrompt) => updateSlide(index, { imagePrompt })}
                        multiline
                        action={
                          <Button type="button" size="sm" variant="outline" onClick={() => regeneratePrompt(index)}>
                            <RefreshCw className="h-4 w-4" />
                            Regenerate prompt
                          </Button>
                        }
                      />
                      <CopySection title="Slide text" value={slideText} />
                      <CopySection title="Canva design direction" value={designDirection} />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function EditableSection({
  title,
  value,
  onChange,
  multiline,
  action,
}: {
  title: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-md border bg-background p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold">{title}</h4>
        <div className="flex gap-2">
          {action}
          <CopyButton value={value} />
        </div>
      </div>
      {multiline ? (
        <Textarea value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <Input value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </div>
  );
}

function DirectionBlock({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-md border bg-card p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <CopyButton value={value} />
      </div>
      <p className="text-sm leading-6 text-muted-foreground">{value}</p>
    </div>
  );
}

function CopySection({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-md border bg-background p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h4 className="text-sm font-semibold">{title}</h4>
        <CopyButton value={value} />
      </div>
      <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{value}</p>
    </div>
  );
}
