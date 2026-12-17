import { Eye, EyeOff } from "lucide-react";

import { Switch } from "@/components/ui/switch";
import { sectionHasContent } from "@/portfolio/rules";
import { usePortfolio } from "@/portfolio/store";
import { SECTION_LABELS, } from "@/portfolio/types";

const ORDER = [
  "about",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "contact",
];

export function VisibilityControls() {
  const { draft, visibility, setVisible } = usePortfolio();
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {ORDER.map((key) => {
        const on = visibility[key];
        const empty = !sectionHasContent(draft, key);
        return (
          <li
            key={key}
            className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-background px-4 py-3"
          >
            <label htmlFor={`show-${key}`} className="flex min-w-0 cursor-pointer items-center gap-3">
              {on ? (
                <Eye className="size-4 shrink-0 text-primary" />
              ) : (
                <EyeOff className="size-4 shrink-0 text-muted-foreground" />
              )}
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-foreground">
                  {SECTION_LABELS[key]}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {empty ? "Nothing to show yet" : on ? "Shown" : "Hidden"}
                </span>
              </span>
            </label>
            <Switch
              id={`show-${key}`}
              aria-label={`Show ${SECTION_LABELS[key]}`}
              checked={on}
              onCheckedChange={(checked) => setVisible(key, checked)}
            />
          </li>
        );
      })}
    </ul>
  );
}
