import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { FileText, LayoutTemplate, PenLine } from "lucide-react";

import { PageIntro, SiteHeader } from "@/components/pg/SiteHeader";
import { Button } from "@/components/ui/button";
import { usePortfolio } from "@/portfolio/store";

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
  const { startFromScratch, loadCvData } = usePortfolio();
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 py-14">
        <PageIntro
          eyebrow="Get started"
          title="Choose Your Starting Point"
          description="Pick the way that suits you. You can change everything later."
        />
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
            <h2 className="mt-5 text-xl font-extrabold text-ink">Use CV Information</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
              Opens the CV editor with example CV details. Uploading and reading your own PDF or
              DOCX file isn't built yet.
            </p>
            <Button
              variant="hero"
              className="mt-6 h-11"
              onClick={() => {
                loadCvData();
                void navigate({ to: "/cv/editor" });
              }}
            >
              Open CV Editor
            </Button>
          </div>
          <div className={card}>
            <span className={icon}>
              <PenLine />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-ink">Start From Scratch</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
              Build your portfolio step by step using the information editor.
            </p>
            <Button
              variant="hero"
              className="mt-6 h-11"
              onClick={() => {
                startFromScratch();
                void navigate({ to: "/builder" });
              }}
            >
              Start Building
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
