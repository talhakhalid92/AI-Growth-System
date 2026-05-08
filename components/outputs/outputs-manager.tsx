"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/copy-button";
import { EmptyState } from "@/components/empty-state";
import { createClient } from "@/lib/supabase/browser";
import { formatSupabaseError } from "@/lib/supabase/errors";
import { formatDate } from "@/lib/utils";
import type { GeneratedOutput } from "@/lib/types";

function outputContent(output: GeneratedOutput) {
  if (typeof output.output === "object" && output.output && !Array.isArray(output.output) && "content" in output.output) {
    return String(output.output.content || "");
  }
  return typeof output.output === "string" ? output.output : JSON.stringify(output.output, null, 2);
}

export function OutputsManager({ initialOutputs }: { initialOutputs: GeneratedOutput[] }) {
  const [outputs, setOutputs] = useState(initialOutputs);

  async function remove(id: string) {
    const { error } = await createClient().from("generated_outputs").delete().eq("id", id);
    if (error) {
      toast.error(formatSupabaseError(error));
      return;
    }
    setOutputs(outputs.filter((output) => output.id !== id));
    toast.success("Output deleted");
  }

  if (outputs.length === 0) {
    return <EmptyState title="No saved outputs yet" description="Generated content, outreach, audits, and lead magnets will appear here." />;
  }

  return (
    <div className="space-y-4">
      {outputs.map((output) => {
        const content = outputContent(output);
        return (
          <Card key={output.id}>
            <CardHeader className="flex-row items-start justify-between space-y-0">
              <div>
                <div className="mb-2 flex flex-wrap gap-2">
                  <Badge>{output.type.replace("_", " ")}</Badge>
                  <Badge className="bg-secondary">{output.client_profiles?.business_name || "No client"}</Badge>
                </div>
                <CardTitle className="text-base">{formatDate(output.created_at)}</CardTitle>
              </div>
              <div className="flex gap-2">
                <CopyButton value={content} />
                <Button size="icon" variant="destructive" onClick={() => remove(output.id)} aria-label="Delete output">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="mb-3 text-sm text-muted-foreground">{output.preview}</p>
              <details>
                <summary className="cursor-pointer text-sm font-medium text-primary">View full output</summary>
                <pre className="mt-3 whitespace-pre-wrap rounded-md bg-muted p-4 text-sm leading-6">{content}</pre>
              </details>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
