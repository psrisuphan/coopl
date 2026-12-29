import { useEffect, useMemo, useState } from "react";
import type { Language } from "./Language";
import { readLanguage, saveLanguage } from "./storage";
import { translate, type MessageParams, type Translate } from "./translate";
import type { MessageKey } from "./messages/th";

/** Current language, its translator and the saved choice. */
export function useLanguageController() {
  const [language, setLanguageState] = useState<Language>(() => readLanguage());

  useEffect(() => {
    if (typeof document !== "undefined") document.documentElement.lang = language;
  }, [language]);

  const t = useMemo<Translate>(
    () => (key: MessageKey, params?: MessageParams) => translate(language, key, params),
    [language],
  );

  return {
    language,
    t,
    setLanguage(next: Language) {
      saveLanguage(next);
      setLanguageState(next);
    },
  };
}

export type LanguageController = ReturnType<typeof useLanguageController>;
