import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { PageIntro, SiteHeader } from "@/components/pg/SiteHeader";
import { TemplateCard } from "@/components/pg/TemplateCard";
import { TemplatePreviewDialog } from "@/components/pg/TemplatePreviewDialog";
import { SAMPLE_CV_DRAFT, SAMPLE_DRAFT } from "@/portfolio/sample";
import { TEMPLATE_LIST } from "@/portfolio/specs";
import { usePortfolio } from "@/portfolio/store";


export const Route = createFileRoute("/templates")({
  head: () => ({
    meta: [
      { title: "Portfolio templates — PortfolioGenie" },
      { name: "description", content: "Three distinct portfolio templates: Modern, Minimal and Creative." },
      { property: "og:title", content: "Portfolio templates — PortfolioGenie" },
      { property: "og:description", content: "Three distinct portfolio templates: Modern, Minimal and Creative." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TemplatesPage,
});

// Example content for gallery previews: the sample profile plus sample experience.
const PREVIEW_DRAFT = { ...SAMPLE_CV_DRAFT, personalInfo: SAMPLE_DRAFT.personalInfo };

function TemplatesPage() {
  const { templateId, templateChosen, setTemplate } = usePortfolio();
  const navigate = useNavigate();
  const [previewing, setPreviewing] = useState(null);
  const use = (template) => {
    setTemplate(template.id);
    void navigate({ to: "/builder" });
  };
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-14">
        <PageIntro
          eyebrow="Template gallery"
          title="Pick a look for your portfolio"
          description="Three different layouts, one set of information. Switch any time — your details stay."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {TEMPLATE_LIST.map((template, index) => (
            <TemplateCard
              key={template.id}
              template={template}
              index={index}
              draft={PREVIEW_DRAFT}
              selected={templateChosen && templateId === template.id}
              onPreview={() => setPreviewing(template)}
              onUse={() => use(template)}
            />
          ))}
        </div>
      </main>
      <TemplatePreviewDialog
        template={previewing}
        draft={PREVIEW_DRAFT}
        onClose={() => setPreviewing(null)}
        onUse={use}
      />
    </div>
  );
}
