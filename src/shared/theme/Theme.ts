/** What the visitor picked. "system" follows the operating system. */
export type Theme = "system" | "light" | "dark";

/** The theme that is actually painted. */
export type ResolvedTheme = "light" | "dark";

export const THEMES: Theme[] = ["system", "light", "dark"];
export const DEFAULT_THEME: Theme = "system";

export function resolveTheme(theme: Theme, prefersDark: boolean): ResolvedTheme {
  if (theme === "system") return prefersDark ? "dark" : "light";
  return theme;
}
