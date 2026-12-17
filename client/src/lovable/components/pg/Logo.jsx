import { Link } from "@tanstack/react-router";

import { cn } from "@/lib/utils";

export function LogoMark({ className }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-primary-foreground shadow-glow",
        className,
      )}
    >
      <svg viewBox="0 0 64 64" className="size-[70%]" fill="currentColor">
        <path d="M30 12c1.6 10.500 6.500 15.400 17 17-10.500 1.600-15.400 6.500-17 17-1.600-10.500-6.500-15.400-17-17 10.500-1.600 15.400-6.500 17-17z" />
        <path
          d="M47 40c.6 3.700 2.300 5.400 6 6-3.700.6-5.400 2.300-6 6-.6-3.700-2.300-5.400-6-6 3.700-.6 5.400-2.300 6-6z"
          opacity=".85"
        />
      </svg>
    </span>
  );
}

export function Logo({ className, compact = false }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2.5", className)} aria-label="PortfolioGenie home">
      <LogoMark />
      <span className={cn("text-lg font-extrabold tracking-tight text-ink", compact && "hidden sm:inline")}>
        Portfolio<span className="text-primary">Genie</span>
      </span>
    </Link>
  );
}
