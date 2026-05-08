import { AiGeneratorForm } from "@/components/ai/ai-generator-form";
import { PageHeader } from "@/components/dashboard/page-header";

export default function AuditPage() {
  return (
    <>
      <PageHeader
        title="Website Audit Tool"
        description="Generate a lightweight AI conversion audit from a URL, niche, and primary conversion goal."
      />
      <AiGeneratorForm kind="website_audit" title="Audit Inputs" />
    </>
  );
}
