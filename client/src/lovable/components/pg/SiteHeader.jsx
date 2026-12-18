import { Link as RouterLink, useLocation } from "react-router-dom";

import { ThemeToggle } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Logo } from "./Logo";

const linkClass =
  "rounded-full px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-primary whitespace-nowrap lg:px-3.5 lg:py-2";
const activeClass = "bg-secondary text-primary";

const NAV_ITEMS = [
  { to: "/start", label: "Start", match: (p) => p === "/start" },
  { to: "/templates", label: "Templates", match: (p) => p === "/templates" },
  {
    to: "/upload-cv",
    label: "Import CV",
    match: (p) => p.startsWith("/upload-cv") || p.startsWith("/review-cv"),
  },
  {
    to: "/builder/basics",
    label: "Builder",
    match: (p) => p.startsWith("/builder"),
  },
  { to: "/preview", label: "Preview", match: (p) => p === "/preview" },
];

/** Unified top navigation bar used across all app pages. */
export function SiteHeader({ actions }) {
  const { pathname } = useLocation();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur-md">
      <div className="mx-auto grid h-16 w-full max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 sm:px-6">
        <Logo compact />
        <nav
          className="flex min-w-0 items-center justify-center gap-0.5 overflow-x-auto"
          aria-label="Main"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.match(pathname);
            return (
              <RouterLink
                key={item.to}
                to={item.to}
                aria-current={isActive ? "page" : undefined}
                className={cn(linkClass, isActive && activeClass)}
              >
                {item.label}
              </RouterLink>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          {actions}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function PageIntro({ eyebrow, title, description }) {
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
