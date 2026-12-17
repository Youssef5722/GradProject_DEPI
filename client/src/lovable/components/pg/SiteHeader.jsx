import { Link } from "@tanstack/react-router";


import { ThemeToggle } from "@/lib/theme";

import { Logo } from "./Logo";

const linkClass =
  "rounded-full px-3.5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-primary";
const activeClass = "bg-secondary text-primary";

/** Top bar for the pages between the landing page and the builder. */
export function SiteHeader({ actions }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur-md">
      <div className="mx-auto grid h-16 w-full max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 sm:px-6">
        <Logo compact />
        <nav className="flex min-w-0 items-center justify-center gap-0.5 overflow-x-auto" aria-label="Main">
          <Link to="/start" className={linkClass} activeProps={{ className: activeClass }}>
            Start
          </Link>
          <Link to="/templates" className={linkClass} activeProps={{ className: activeClass }}>
            Templates
          </Link>
          <Link to="/cv/editor" className={linkClass} activeProps={{ className: activeClass }}>
            <span className="whitespace-nowrap">CV Editor</span>
          </Link>
          <Link to="/builder" className={linkClass} activeProps={{ className: activeClass }}>
            Builder
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          {actions}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
}



) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="inline-flex items-center rounded-full border border-primary/15 bg-card px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-primary shadow-soft">
        {eyebrow}
      </span>
      <h1 className="mt-5 font-serif text-4xl tracking-tight text-ink sm:text-5xl">{title}</h1>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
        {description}
      </p>
    </div>
  );
}
