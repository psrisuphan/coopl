import { useEffect, useState } from "react";
import { resolveTheme, type ResolvedTheme, type Theme } from "./Theme";
import { readTheme, saveTheme } from "./storage";

const DARK_QUERY = "(prefers-color-scheme: dark)";

function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(DARK_QUERY).matches
    : false;
}

/** Current theme, what it resolves to, and the saved preference. */
export function useThemeController() {
  const [theme, setThemeState] = useState<Theme>(() => readTheme());
  const [systemDark, setSystemDark] = useState<boolean>(() => systemPrefersDark());

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(DARK_QUERY);
    const update = () => setSystemDark(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const resolved = resolveTheme(theme, systemDark);

  useEffect(() => {
    if (typeof document !== "undefined") document.documentElement.dataset.theme = resolved;
  }, [resolved]);

  return {
    theme,
    resolved,
    setTheme(next: Theme) {
      saveTheme(next);
      setThemeState(next);
    },
  };
}

export type ThemeController = ReturnType<typeof useThemeController>;
export type { ResolvedTheme };
