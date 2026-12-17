import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

import portrait from "@/assets/developer-portrait-warm.jpg";
import { Logo } from "@/components/pg/Logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/lib/theme";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PortfolioGenie — Build a portfolio that gets you noticed" },
      {
        name: "description",
        content:
          "Turn your skills, projects and experience into a professional portfolio without writing website code.",
      },
      { property: "og:title", content: "PortfolioGenie — Build a portfolio that gets you noticed" },
      {
        property: "og:description",
        content: "A portfolio builder for developers and programming students, with live preview.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-gradient-soft">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
        <Logo />
        <span className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild variant="hero" className="h-10 px-5">
            <Link to="/start">Get Started</Link>
          </Button>
        </span>
      </header>
      <main className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-10 lg:grid-cols-2 lg:py-20">
        <div>
          <span className="inline-flex rounded-full border border-primary/15 bg-card px-4 py-1.5 text-sm font-semibold text-primary shadow-soft">
            Your Portfolio, Reimagined
          </span>
          <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Your Story Deserves a{" "}
            <span className="font-serif font-medium italic text-gradient-brand">Beautiful Portfolio.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
            Turn your skills, projects, and experience into a professional portfolio that reflects
            your personality.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="hero" size="xl">
              <Link to="/start">
                Build My Portfolio <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="pill" size="xl">
              <Link to="/templates">Explore Templates</Link>
            </Button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-foreground">
            {["Easy to use", "Live preview", "No coding required"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="size-4 text-success" /> {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -left-10 -top-10 size-40 rounded-blob bg-primary-glow/30" />
          <div className="absolute -inset-4 rotate-6 rounded-[3rem] bg-gradient-accent" />
          <img
            src={portrait}
            alt="A developer smiling with her arms crossed"
            width={1152}
            height={1440}
            fetchPriority="high"
            className="relative aspect-[4/5] w-full rounded-[2.5rem] border-4 border-card object-cover shadow-float"
          />
        </div>
      </main>
    </div>
  );
}
