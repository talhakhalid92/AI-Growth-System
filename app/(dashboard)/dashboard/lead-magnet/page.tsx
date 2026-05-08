import { AiGeneratorForm } from "@/components/ai/ai-generator-form";
import { PageHeader } from "@/components/dashboard/page-header";

export default function LeadMagnetPage() {
  return (
    <>
      <PageHeader
        title="Lead Magnet Generator"
        description="Create lead magnet ideas, landing copy, capture CTA, and a five-email nurture sequence."
      />
      <AiGeneratorForm kind="lead_magnet" title="Lead Magnet Brief" />
    </>
  );
}
