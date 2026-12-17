import { cn } from "@/lib/utils";

export function Sparkle({ className }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M12 0c.9 6.6 4.500 10.200 12 12-7.500 1.800-11.100 5.400-12 12-.9-6.600-4.500-10.200-12-12C7.500 10.200 11.100 6.600 12 0z" />
    </svg>
  );
}

/** A loose hand-drawn underline. */
export function Squiggle({ className }) {
  return (
    <svg viewBox="0 0 200 14" aria-hidden className={className} fill="none" preserveAspectRatio="none">
      <path
        d="M2 9c18-7 34-7 50-2s32 6 48 1 32-7 48-2 34 4 50-1"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** A soft organic shape for backgrounds. */
export function Blob({ className, alt = false }) {
  return <div aria-hidden className={cn("absolute", alt ? "rounded-blob-2" : "rounded-blob", className)} />;
}

/** Small uppercase label above a heading. */
export function Eyebrow({ children, className }) {
  return (
    <p className={cn("flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-primary", className)}>
      <Sparkle className="size-3 text-primary-glow" />
      {children}
    </p>
  );
}
