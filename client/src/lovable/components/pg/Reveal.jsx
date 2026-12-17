import { useEffect, useRef, useState, } from "react";

import { cn } from "@/lib/utils";

/**
 * Fades and slides its children in as they scroll into view. Content that is already on
 * screen when the page loads is never hidden, so nothing blinks or waits on scripts.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}




) {
  const ref = useRef(null);
  const [state, setState] = useState("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    setState("hidden");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState("shown");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const style = state === "shown" && delay ? { transitionDelay: `${delay}ms` } : {};
  return (
    <div
      ref={ref}
      style={style}
      className={cn(state === "hidden" && "reveal-hidden", state === "shown" && "reveal-shown", className)}
    >
      {children}
    </div>
  );
}
