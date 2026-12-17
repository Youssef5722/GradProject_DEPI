import { Monitor, Moon, Smartphone, Sun, Tablet } from "lucide-react";

import { cn } from "@/lib/utils";
import { DEVICE_WIDTH, } from "@/portfolio/types";

import { PortfolioRenderer } from "./PortfolioRenderer";
import { ScaledFrame } from "./ScaledFrame";

const DEVICES = [
  { id: "desktop", label: "Desktop", Icon: Monitor },
  { id: "tablet", label: "Tablet", Icon: Tablet },
  { id: "mobile", label: "Mobile", Icon: Smartphone },
];

export function DeviceSwitch({
  device,
  onChange,
  showLabels = false,
}



) {
  return (
    <div
      role="group"
      aria-label="Preview size"
      className="inline-flex items-center gap-0.5 rounded-full border border-border bg-card p-1 shadow-soft"
    >
      {DEVICES.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={device === id}
          aria-label={`${label} preview`}
          onClick={() => onChange(id)}
          className={cn(
            "flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors",
            device === id
              ? "bg-gradient-brand text-primary-foreground shadow-glow"
              : "text-muted-foreground hover:bg-secondary hover:text-primary",
          )}
        >
          <Icon className="size-4" />
          {showLabels && <span className="hidden sm:inline">{label}</span>}
        </button>
      ))}
    </div>
  );
}

/** Switches the portfolio itself between its light and dark look. */
export function ModeSwitch({ mode, onChange }) {
  const options = [
    { id: "light", label: "Light", Icon: Sun },
    { id: "dark", label: "Dark", Icon: Moon },
  ] ;
  return (
    <div
      role="group"
      aria-label="Portfolio theme"
      className="inline-flex items-center gap-0.5 rounded-full border border-border bg-card p-1 shadow-soft"
    >
      {options.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={mode === id}
          aria-label={`${label} portfolio theme`}
          onClick={() => onChange(id)}
          className={cn(
            "flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors",
            mode === id
              ? "bg-gradient-brand text-primary-foreground shadow-glow"
              : "text-muted-foreground hover:bg-secondary hover:text-primary",
          )}
        >
          <Icon className="size-4" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}

function siteAddress(draft) {
  const slug = draft.personalInfo.fullName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
  return `${slug || "yourname"}.dev`;
}

/** A browser-style frame showing the portfolio at the chosen device width. */
export function DevicePreview({
  draft,
  spec,
  device,
  className,
}




) {
  const width = DEVICE_WIDTH[device];
  return (
    <div
      className={cn(
        "mx-auto flex h-full w-full flex-col overflow-hidden border border-border bg-card shadow-float transition-[max-width] duration-300",
        device === "mobile" ? "rounded-[2rem] border-4 border-ink" : "rounded-2xl",
        className,
      )}
      style={{ maxWidth: device === "desktop" ? undefined : width + (device === "mobile" ? 8 : 2) }}
    >
      {device !== "mobile" && (
        <div className="flex shrink-0 items-center gap-3 border-b border-border bg-muted px-4 py-2.5">
          <div className="flex gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-destructive/60" />
            <span className="size-2.5 rounded-full bg-warning/70" />
            <span className="size-2.5 rounded-full bg-success/70" />
          </div>
          <div className="mx-auto w-full max-w-xs truncate rounded-full bg-card px-4 py-1 text-center text-xs text-muted-foreground">
            {siteAddress(draft)}
          </div>
          <div className="w-10" />
        </div>
      )}
      <div className="min-h-0 flex-1">
        <ScaledFrame width={width} key={device}>
          <PortfolioRenderer draft={draft} spec={spec} />
        </ScaledFrame>
      </div>
    </div>
  );
}
