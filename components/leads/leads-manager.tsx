"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/empty-state";
import { Field } from "@/components/forms/field";
import { createClient } from "@/lib/supabase/browser";
import { formatSupabaseError } from "@/lib/supabase/errors";
import { formatDate } from "@/lib/utils";
import type { Lead } from "@/lib/types";

const statuses = ["new", "contacted", "replied", "booked", "closed", "lost"] as const;
const emptyForm = {
  name: "",
  company: "",
  email: "",
  phone: "",
  website: "",
  niche: "",
  status: "new",
  notes: "",
  last_contacted_date: "",
};

export function LeadsManager({ initialLeads }: { initialLeads: Lead[] }) {
  const [leads, setLeads] = useState(initialLeads);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const visibleLeads = useMemo(() => leads.filter((lead) => filter === "all" || lead.status === filter), [leads, filter]);

  function edit(lead: Lead) {
    setEditingId(lead.id);
    setForm({
      name: lead.name || "",
      company: lead.company || "",
      email: lead.email || "",
      phone: lead.phone || "",
      website: lead.website || "",
      niche: lead.niche || "",
      status: lead.status,
      notes: lead.notes || "",
      last_contacted_date: lead.last_contacted_date || "",
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    const supabase = createClient();
    const query = editingId
      ? supabase.from("leads").update(form).eq("id", editingId).select("*").single()
      : supabase.from("leads").insert(form).select("*").single();
    const { data, error } = await query;
    if (error) {
      toast.error(formatSupabaseError(error));
      return;
    }
    setLeads(editingId ? leads.map((lead) => (lead.id === editingId ? data : lead)) : [data, ...leads]);
    setEditingId(null);
    setForm(emptyForm);
    toast.success(editingId ? "Lead updated" : "Lead added");
  }

  async function remove(id: string) {
    const { error } = await createClient().from("leads").delete().eq("id", id);
    if (error) {
      toast.error(formatSupabaseError(error));
      return;
    }
    setLeads(leads.filter((lead) => lead.id !== id));
    toast.success("Lead deleted");
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>{editingId ? "Edit Lead" : "Add Lead"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={save}>
            <Field label="Name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
            <Field label="Company"><Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></Field>
            <Field label="Email"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Website"><Input value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></Field>
            <Field label="Niche"><Input value={form.niche} onChange={(e) => setForm({ ...form, niche: e.target.value })} /></Field>
            <Field label="Status">
              <Select value={form.status} onValueChange={(status) => setForm({ ...form, status })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{statuses.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
            <Field label="Last contacted date">
              <Input type="date" value={form.last_contacted_date} onChange={(e) => setForm({ ...form, last_contacted_date: e.target.value })} />
            </Field>
            <Field label="Notes"><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
            <div className="flex gap-2">
              <Button><Plus className="h-4 w-4" />Save lead</Button>
              {editingId && <Button type="button" variant="ghost" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</Button>}
            </div>
          </form>
        </CardContent>
      </Card>
      <div className="space-y-4">
        <div className="max-w-xs">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {statuses.map((status) => <SelectItem key={status} value={status}>{status}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        {visibleLeads.length === 0 ? (
          <EmptyState title="No leads found" description="Add a lead or change the status filter." />
        ) : (
          visibleLeads.map((lead) => (
            <Card key={lead.id}>
              <CardHeader className="flex-row items-start justify-between space-y-0">
                <div>
                  <CardTitle>{lead.name}</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">{lead.company || lead.email || "No company set"}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="icon" variant="outline" onClick={() => edit(lead)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="destructive" onClick={() => remove(lead.id)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardHeader>
              <CardContent className="grid gap-3 text-sm text-muted-foreground md:grid-cols-2">
                <p><Badge>{lead.status}</Badge></p>
                <p>Last contacted: {formatDate(lead.last_contacted_date)}</p>
                <p>Email: {lead.email || "Not set"}</p>
                <p>Phone: {lead.phone || "Not set"}</p>
                <p>Website: {lead.website || "Not set"}</p>
                <p>Niche: {lead.niche || "Not set"}</p>
                <p className="md:col-span-2">Notes: {lead.notes || "No notes"}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
