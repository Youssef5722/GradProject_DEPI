import { useState } from "react";

import { ArrowLeft } from "lucide-react";

import { DevicePreview, DeviceSwitch, ModeSwitch } from "@/components/portfolio/DevicePreview";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DEFAULT_VISIBILITY } from "@/portfolio/specs";


export function TemplatePreviewDialog({
  template,
  draft,
  usingUserData = false,
  onClose,
  onUse,
}) {
  const [device, setDevice] = useState("desktop");
  const [mode, setMode] = useState("light");
  return (
    <Dialog open={template !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex h-[94dvh] w-[96vw] max-w-6xl flex-col gap-0 overflow-hidden rounded-3xl bg-background p-0 sm:rounded-3xl">
        {template && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card py-3 pl-5 pr-14">
              <div className="min-w-0">
                <DialogTitle className="truncate text-lg font-extrabold text-ink">
                  {template.name}
                </DialogTitle>
                <DialogDescription className="truncate text-xs">
                  {template.tagline} · {usingUserData ? "shown with your portfolio data" : "shown with example information"}
                </DialogDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="pill" className="h-10 px-4" onClick={onClose}>
                  <ArrowLeft /> Back
                </Button>
                <ModeSwitch mode={mode} onChange={setMode} />
                <DeviceSwitch device={device} onChange={setDevice} />
                <Button variant="hero" className="h-10 px-5" onClick={() => onUse(template, mode)}>
                  Use This Template
                </Button>
              </div>
            </div>
            <div className="min-h-0 flex-1 bg-dots p-3 sm:p-6">
              <DevicePreview
                draft={draft}
                spec={{ ...template, visibility: DEFAULT_VISIBILITY, mode }}
                device={device}
              />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
