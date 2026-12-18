import { Moon, Sun } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, } from "react";

import { cn } from "@/lib/utils";

 

export const THEME_STORAGE_KEY = "portfoliogenie-theme";

/** Runs before the page paints, so a saved dark theme never flashes light first. */
export const THEME_INIT_SCRIPT = `(function(){try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="dark")document.documentElement.classList.add("dark")}catch(e){}})()`;






const Ctx = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    if (typeof document !== "undefined" && document.documentElement.classList.contains("dark")) {
      return "dark";
    }
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const setTheme = useCallback((next) => {
    const root = document.documentElement;
    root.classList.add("theme-switching");
    root.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private browsing can block storage; the theme still applies for this visit.
    }
    setThemeState(next);
    window.setTimeout(() => root.classList.remove("theme-switching"), 450);
  }, []);

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme() {
  const store = useContext(Ctx);
  if (!store) throw new Error("useTheme must be used inside ThemeProvider");
  return store;
}

/** Sun and moon switch. The thumb position follows the .dark class, so it is right before React loads. */
export function ThemeToggle({ className }) {
  const { theme, setTheme } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={cn(
        "relative inline-flex h-9 w-[4.25rem] shrink-0 cursor-pointer items-center justify-between rounded-full border border-border bg-secondary px-2.5 text-muted-foreground transition-colors hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute left-1 top-1 size-[1.625rem] rounded-full bg-gradient-brand shadow-glow transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] dark:translate-x-8 motion-reduce:transition-none"
      />
      <Sun className="relative size-3.5 rotate-0 text-primary-foreground transition-all duration-500 dark:-rotate-90 dark:text-muted-foreground" />
      <Moon className="relative size-3.5 rotate-90 transition-all duration-500 dark:rotate-0 dark:text-primary-foreground" />
    </button>
  );
}
