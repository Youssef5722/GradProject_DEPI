import { useEffect, useRef, useState, } from "react";

import { cn } from "@/lib/utils";

/**
 * Renders children at a fixed design width and scales them down to fit the space available,
 * so a 1280px desktop site can be shown inside a narrow panel.
 */
export function ScaledFrame({
  width,
  children,
  className,
  scroll = true,
}




) {
  const ref = useRef(null);
  const [box, setBox] = useState(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = box ? Math.min(1, box.w / width) : 1;

  return (
    <div
      ref={ref}
      className={cn("relative mx-auto h-full w-full overflow-hidden", className)}
      style={{ maxWidth: width }}
    >
      <div
        data-testid="scaled-frame-content"
        className={cn(
          "absolute left-0 top-0 origin-top-left",
          scroll ? "overflow-y-auto overflow-x-hidden" : "pointer-events-none overflow-hidden",
        )}
        style={{
          width,
          height: box ? box.h / scale : "100%",
          transform: `scale(${scale})`,
          visibility: box ? "visible" : "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
}
