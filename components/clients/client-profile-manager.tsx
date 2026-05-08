"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/empty-state";
import { Field } from "@/components/forms/field";
import { createClient } from "@/lib/supabase/browser";
import { formatSupabaseError } from "@/lib/supabase/errors";
import type { ClientProfile } from "@/lib/types";

const emptyForm = {
  business_name: "",
  website_url: "",
  industry: "",
  target_audience: "",
  services: "",
  brand_tone: "",
  main_goal: "",
  competitors: "",
};

export function ClientProfileManager({ initialProfiles }: { initialProfiles: ClientProfile[] }) {
  const [profiles, setProfiles] = useState(initialProfiles);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function edit(profile: ClientProfile) {
    setEditingId(profile.id);
    setForm({
      business_name: profile.business_name || "",
      website_url: profile.website_url || "",
      industry: profile.industry || "",
      target_audience: profile.target_audience || "",
      services: profile.services || "",
      brand_tone: profile.brand_tone || "",
      main_goal: profile.main_goal || "",
      competitors: profile.competitors || "",
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const payload = { ...form };
    const query = editingId
      ? supabase.from("client_profiles").update(payload).eq("id", editingId).select("*").single()
      : supabase.from("client_profiles").insert(payload).select("*").single();
    const { data, error } = await query;
    setLoading(false);

    if (error) {
      toast.error(formatSupabaseError(error));
      return;
    }

    setProfiles(editingId ? profiles.map((profile) => (profile.id === editingId ? data : profile)) : [data, ...profiles]);
    setForm(emptyForm);
    setEditingId(null);
    toast.success(editingId ? "Client profile updated" : "Client profile added");
  }

  async function remove(id: string) {
    const { error } = await createClient().from("client_profiles").delete().eq("id", id);
    if (error) {
      toast.error(formatSupabaseError(error));
      return;
    }
    setProfiles(profiles.filter((profile) => profile.id !== id));
    toast.success("Client profile deleted");
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>{editingId ? "Edit Brand Profile" : "Add Brand Profile"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={save}>
            <Field label="Business name">
              <Input value={form.business_name} onChange={(e) => setForm({ ...form, business_name: e.target.value })} required />
            </Field>
            <Field label="Website URL">
              <Input value={form.website_url} onChange={(e) => setForm({ ...form, website_url: e.target.value })} />
            </Field>
            <Field label="Industry / niche">
              <Input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
            </Field>
            <Field label="Target audience">
              <Textarea value={form.target_audience} onChange={(e) => setForm({ ...form, target_audience: e.target.value })} />
            </Field>
            <Field label="Services / offers">
              <Textarea value={form.services} onChange={(e) => setForm({ ...form, services: e.target.value })} />
            </Field>
            <Field label="Brand tone">
              <Input value={form.brand_tone} onChange={(e) => setForm({ ...form, brand_tone: e.target.value })} />
            </Field>
            <Field label="Main goal">
              <Input value={form.main_goal} onChange={(e) => setForm({ ...form, main_goal: e.target.value })} />
            </Field>
            <Field label="Competitors">
              <Textarea value={form.competitors} onChange={(e) => setForm({ ...form, competitors: e.target.value })} />
            </Field>
            <div className="flex gap-2">
              <Button disabled={loading}>
                <Plus className="h-4 w-4" />
                {loading ? "Saving..." : "Save profile"}
              </Button>
              {editingId && (
                <Button type="button" variant="ghost" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
      <div className="space-y-4">
        {profiles.length === 0 ? (
          <EmptyState title="No client profiles yet" description="Create one reusable profile to make every AI prompt sharper." />
        ) : (
          profiles.map((profile) => (
            <Card key={profile.id}>
              <CardHeader className="flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle>{profile.business_name}</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">{profile.industry || "No niche set"}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="icon" variant="outline" onClick={() => edit(profile)} aria-label="Edit profile">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="destructive" onClick={() => remove(profile.id)} aria-label="Delete profile">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="grid gap-3 text-sm text-muted-foreground md:grid-cols-2">
                <p><span className="font-medium text-foreground">Audience:</span> {profile.target_audience || "Not set"}</p>
                <p><span className="font-medium text-foreground">Tone:</span> {profile.brand_tone || "Not set"}</p>
                <p><span className="font-medium text-foreground">Goal:</span> {profile.main_goal || "Not set"}</p>
                <p><span className="font-medium text-foreground">Website:</span> {profile.website_url || "Not set"}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
