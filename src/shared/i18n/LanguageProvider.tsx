import type { ReactNode } from "react";
import { LanguageContext } from "./languageContext";
import { useLanguageController } from "./useLanguageController";

/** Makes the chosen language available to every page. */
export function LanguageProvider({ children }: { children: ReactNode }) {
  return <LanguageContext value={useLanguageController()}>{children}</LanguageContext>;
}
