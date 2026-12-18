
import { Sparkles } from "lucide-react";

import { isDraftEmpty, sectionHasContent } from "@/portfolio/rules";

import { getContrastTextColor } from "../../../renderer/shared/helpers.js";



import { CreativePortfolioTemplate } from "./templates/Creative";
import { MinimalProfessionalTemplate } from "./templates/Minimal";
import { ModernDeveloperTemplate } from "./templates/Modern";

const TEMPLATES = {
  modern: ModernDeveloperTemplate,
  minimal: MinimalProfessionalTemplate,
  creative: CreativePortfolioTemplate,
};

/**
 * The single place a portfolio is drawn. Every preview (builder, full preview,
 * gallery thumbnails) renders through here with a Draft and a Spec.
 * Layout responds to the width of this element, not the browser window.
 */
export function PortfolioRenderer({ draft, spec }) {
  const template = TEMPLATES[spec.id];
  const visible = spec.sectionOrder.filter(
    (key) => spec.visibility[key] && sectionHasContent(draft, key),
  );
  const colors = spec.themes[spec.mode];
  const accent = spec.customPrimaryColor || colors.accent;
  const onAccent = spec.customPrimaryColor
    ? getContrastTextColor(spec.customPrimaryColor)
    : colors.onAccent;
  const theme = {
    "--pf-bg": colors.bg,
    "--pf-surface": colors.surface,
    "--pf-soft": colors.soft,
    "--pf-accent": accent,
    "--pf-accent-2": colors.accent2,
    "--pf-on-accent": onAccent,
    "--pf-deep": colors.deep,
    "--pf-on-deep": colors.onDeep,
    "--pf-ink": colors.ink,
    "--pf-muted": colors.muted,
    "--pf-line": colors.line,
    "--pf-display": colors.displayFont,
    colorScheme: spec.mode,
  };
  const { Shell, Hero } = template;

  return (
    <div data-pf-root data-template={spec.id} data-pf-mode={spec.mode} className="@container min-h-full" style={theme}>
      <Shell draft={draft} spec={spec} visible={visible}>
        <Hero draft={draft} spec={spec} />
        {isDraftEmpty(draft) && (
          <div className="mx-auto my-10 flex w-[min(90%,32rem)] flex-col items-center gap-2 rounded-3xl border border-dashed border-pf-accent/50 bg-pf-surface px-6 py-10 text-center">
            <Sparkles className="size-6 text-pf-accent" />
            <p className="font-pf-display text-xl text-pf-ink">Your portfolio starts here</p>
            <p className="text-sm text-pf-muted">
              Add your details, skills and projects — each one appears on this page as you type.
            </p>
          </div>
        )}
        {visible.map((key) => {
          const Section = template.sections[key];
          return <Section key={key} draft={draft} spec={spec} />;
        })}
      </Shell>
    </div>
  );
}
