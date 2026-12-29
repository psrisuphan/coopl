import { createContext, useContext } from "react";
import { translate } from "./translate";
import type { LanguageController } from "./useLanguageController";

/** Thai fallback for components rendered without the app provider, such as tests. */
const fallback: LanguageController = {
  language: "th",
  t: (key, params) => translate("th", key, params),
  setLanguage: () => undefined,
};

export const LanguageContext = createContext<LanguageController>(fallback);

/** Current language and translator, from any view below LanguageProvider. */
export function useLanguage(): LanguageController {
  return useContext(LanguageContext);
}
