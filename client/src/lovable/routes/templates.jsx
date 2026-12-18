import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { PageIntro } from "@/components/pg/SiteHeader";
import { TemplateCard } from "@/components/pg/TemplateCard";
import { TemplatePreviewDialog } from "@/components/pg/TemplatePreviewDialog";
import { SAMPLE_CV_DRAFT, SAMPLE_DRAFT } from "@/portfolio/sample";
import { TEMPLATE_LIST } from "@/portfolio/specs";
import {
  portfolioHasUserData,
  resolveTemplateId,
  toRendererDraft,
} from "../../renderer/portfolioAdapter.js";
import { usePortfolio } from "../../store/usePortfolio.js";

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
const SAMPLE_PREVIEW_DRAFT = { ...SAMPLE_CV_DRAFT, personalInfo: SAMPLE_DRAFT.personalInfo };

function TemplatesPage() {
  const { portfolio, updateSettings } = usePortfolio();
  const navigate = useNavigate();
  const [previewing, setPreviewing] = useState(null);

  const selectedTemplateId = resolveTemplateId(portfolio?.settings?.templateId);
  const usingUserData = useMemo(() => portfolioHasUserData(portfolio), [portfolio]);
  const modalDraft = useMemo(
    () => (usingUserData ? toRendererDraft(portfolio) : SAMPLE_PREVIEW_DRAFT),
    [portfolio, usingUserData],
  );

  const handleUseTemplate = (template, chosenMode) => {
    const resolvedMode =
      chosenMode === "dark" || chosenMode === "light"
        ? chosenMode
        : portfolio?.settings?.theme?.mode || template.defaultTheme.mode;

    updateSettings({
      templateId: template.id,
      theme: {
        ...template.defaultTheme,
        mode: resolvedMode,
      },
    });
    setPreviewing(null);
    void navigate({ to: "/builder/basics" });
  };

  return (
    <div className="bg-background">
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
              draft={SAMPLE_PREVIEW_DRAFT}
              selected={selectedTemplateId === template.id}
              onPreview={() => setPreviewing(template)}
              onUse={(mode) => handleUseTemplate(template, mode)}
            />
          ))}
        </div>
      </main>
      <TemplatePreviewDialog
        template={previewing}
        draft={modalDraft}
        usingUserData={usingUserData}
        onClose={() => setPreviewing(null)}
        onUse={(template, mode) => handleUseTemplate(template, mode)}
      />
    </div>
  );
}
