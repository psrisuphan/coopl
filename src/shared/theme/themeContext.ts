import { createContext, useContext } from "react";
import type { ThemeController } from "./useThemeController";

/** Light fallback for components rendered without the app provider, such as tests. */
const fallback: ThemeController = {
  theme: "system",
  resolved: "light",
  setTheme: () => undefined,
};

export const ThemeContext = createContext<ThemeController>(fallback);

/** Current theme and its setter, from any view below ThemeProvider. */
export function useTheme(): ThemeController {
  return useContext(ThemeContext);
}
