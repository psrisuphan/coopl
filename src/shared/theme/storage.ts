import { DEFAULT_THEME, type Theme } from "./Theme";

export const THEME_STORAGE_KEY = "coopl.theme";

/** Only a theme we know is accepted. */
export function parseTheme(value: unknown): Theme | null {
  return value === "system" || value === "light" || value === "dark" ? value : null;
}

/** Saved choice, then the operating system, then "system". */
export function readTheme(storage?: Pick<Storage, "getItem">): Theme {
  let saved: string | null = null;
  try {
    const source = storage ?? (typeof localStorage === "undefined" ? undefined : localStorage);
    saved = source?.getItem(THEME_STORAGE_KEY) ?? null;
  } catch {
    // Private mode can refuse storage. Following the system still works.
  }
  return parseTheme(saved) ?? DEFAULT_THEME;
}

export function saveTheme(theme: Theme, storage?: Pick<Storage, "setItem">): void {
  try {
    const target = storage ?? (typeof localStorage === "undefined" ? undefined : localStorage);
    target?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The page still switches for this visit, even if it cannot be remembered.
  }
}
