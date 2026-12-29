import type { ReactNode } from "react";
import { ThemeContext } from "./themeContext";
import { useThemeController } from "./useThemeController";

/** Makes the chosen theme available to every page. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  return <ThemeContext value={useThemeController()}>{children}</ThemeContext>;
}
