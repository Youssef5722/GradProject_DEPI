import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, FileText, LayoutTemplate, PenLine, RotateCcw } from "lucide-react";
import { useState } from "react";

import { PageIntro } from "@/components/pg/SiteHeader";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import { portfolioHasUserData } from "../../renderer/portfolioAdapter.js";
import { getTemplate } from "../../renderer/registry.js";
import { usePortfolio } from "../../store/usePortfolio.js";

export const Route = createFileRoute("/start")({
  head: () => ({
    meta: [
      { title: "Choose your starting point — PortfolioGenie" },
      { name: "description", content: "Start from a template, your CV, or a blank portfolio." },
      { property: "og:title", content: "Choose your starting point — PortfolioGenie" },
      { property: "og:description", content: "Start from a template, your CV, or a blank portfolio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StartPage,
});

const card =
  "flex flex-col rounded-3xl border border-border bg-card p-7 shadow-soft transition-all hover:-translate-y-1 hover:shadow-float";
const icon = "flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary";

function StartPage() {
  const { portfolio, hasDraft, resetPortfolio } = usePortfolio();
  const navigate = useNavigate();
  const [confirmAction, setConfirmAction] = useState(null);

  const hasSavedWork = hasDraft || portfolioHasUserData(portfolio);
  const activeTemplate = getTemplate(portfolio?.settings?.templateId);
  const draftOwner = portfolio?.profile?.fullName?.trim();

  function handleConfirmStartOver() {
    const action = confirmAction;
    setConfirmAction(null);
    resetPortfolio();
    if (action === "scratch") {
      void navigate({ to: "/builder/basics" });
    }
  }

  function handleStartFromScratch() {
    if (hasSavedWork) {
      setConfirmAction("scratch");
      return;
    }
    void navigate({ to: "/builder/basics" });
  }

  return (
    <div className="bg-background">
      <main className="mx-auto max-w-6xl px-5 py-14">
        <PageIntro
          eyebrow="Get started"
          title="Choose Your Starting Point"
          description="Pick the way that suits you. You can change everything later."
        />

        {hasSavedWork && (
          <section
            aria-label="Saved portfolio draft"
            className="mt-10 flex flex-col justify-between gap-5 rounded-3xl border border-primary/25 bg-card p-6 shadow-soft sm:flex-row sm:items-center"
          >
            <div className="min-w-0">
              <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                Saved Draft
              </span>
              <h2 className="mt-2 text-xl font-extrabold text-ink">
                Continue where you left off
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {draftOwner
                  ? `Draft for ${draftOwner} using ${activeTemplate.name}.`
                  : `You have a saved portfolio draft using ${activeTemplate.name}.`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button asChild variant="hero" className="h-11 px-5">
                <Link to="/builder/basics">
                  Continue Editing <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 px-4 border-destructive/40 text-destructive hover:bg-destructive hover:text-destructive-foreground"
                onClick={() => setConfirmAction("reset")}
              >
                <RotateCcw className="size-4" /> Start Over
              </Button>
            </div>
          </section>
        )}

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className={card}>
            <span className={icon}>
              <LayoutTemplate />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-ink">Choose a Template</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
              Start with a professionally designed portfolio and customize it with your
              information. 3 templates available.
            </p>
            <Button asChild variant="hero" className="mt-6 h-11">
              <Link to="/templates">Browse Templates</Link>
            </Button>
          </div>

          <div className={card}>
            <span className={icon}>
              <FileText />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-ink">Import PDF CV</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
              Upload your PDF resume and let AI extract your experience, skills, projects, and
              education automatically.
            </p>
            <Button asChild variant="hero" className="mt-6 h-11">
              <Link to="/upload-cv">Upload PDF CV</Link>
            </Button>
          </div>

          <div className={card}>
            <span className={icon}>
              <PenLine />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-ink">Start From Scratch</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
              Build your portfolio step by step using the guided information editor.
            </p>
            <Button
              variant="hero"
              className="mt-6 h-11"
              onClick={handleStartFromScratch}
            >
              Start Building
            </Button>
          </div>
        </div>
      </main>

      <ConfirmDialog
        open={confirmAction !== null}
        title="Start a new portfolio?"
        description="This will permanently clear your saved portfolio draft so you can start fresh."
        confirmLabel="Yes, Start Over"
        onConfirm={handleConfirmStartOver}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
