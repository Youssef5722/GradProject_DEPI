import { Check, Eye } from "lucide-react";
import { useState } from "react";

import { ModeSwitch } from "@/components/portfolio/DevicePreview";
import { PortfolioRenderer } from "@/components/portfolio/PortfolioRenderer";
import { ScaledFrame } from "@/components/portfolio/ScaledFrame";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DEFAULT_VISIBILITY } from "@/portfolio/specs";


export function TemplateThumb({
  template,
  draft,
  className,
  mode = "light",
}




) {
  return (
    <div className={cn("overflow-hidden bg-muted", className)} aria-hidden>
      <ScaledFrame width={1280} scroll={false}>
        <PortfolioRenderer draft={draft} spec={{ ...template, visibility: DEFAULT_VISIBILITY, mode }} />
      </ScaledFrame>
    </div>
  );
}

export function TemplateCard({
  template,
  index,
  draft,
  selected,
  onPreview,
  onUse,
  compact = false,
}







) {
  const [mode, setMode] = useState("light");
  return (
    <article
      data-selected={selected}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-3xl border-2 bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-float",
        selected ? "border-primary" : "border-transparent",
      )}
    >
      {selected && (
        <span className="absolute right-4 top-4 z-10 flex items-center gap-1 rounded-full bg-gradient-brand px-3 py-1 text-xs font-bold text-primary-foreground shadow-glow">
          <Check className="size-3.5" /> Selected
        </span>
      )}
      <button
        type="button"
        onClick={onPreview}
        aria-label={`Preview ${template.name}`}
        className="relative block cursor-pointer border-b border-border"
      >
        <TemplateThumb template={template} draft={draft} mode={mode} className={compact ? "h-44" : "h-72"} />
        <span className="absolute inset-0 flex items-center justify-center bg-ink/0 opacity-0 transition-all group-hover:bg-ink/30 group-hover:opacity-100">
          <span className="flex items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-bold text-ink shadow-float">
            <Eye className="size-4" /> Preview
          </span>
        </span>
      </button>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            {String(index + 1).padStart(2, "0")} · {template.category}
          </p>
          <ModeSwitch mode={mode} onChange={setMode} />
        </div>
        <h3 className="mt-2 font-serif text-2xl text-ink">{template.name}</h3>
        {!compact && (
          <>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {template.description}
            </p>
            <p className="mt-3 text-xs font-medium text-muted-foreground">
              <span className="font-bold text-foreground">Ideal for:</span> {template.idealFor}
            </p>
          </>
        )}
        <div className="mt-5 grid grid-cols-2 gap-2 pt-1 sm:mt-auto sm:pt-5">
          <Button variant="pill" className="h-10" onClick={onPreview}>
            Preview
          </Button>
          <Button variant={selected ? "soft" : "hero"} className="h-10" onClick={() => onUse(mode)}>
            {selected ? "Selected" : compact ? "Use" : "Use This Template"}
          </Button>
        </div>
      </div>
    </article>
  );
}
