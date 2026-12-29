import { DEFAULT_LANGUAGE, type Language } from "./Language";

export const LANGUAGE_STORAGE_KEY = "coopl.language";

/** Only a language we know is accepted. */
export function parseLanguage(value: unknown): Language | null {
  return value === "th" || value === "en" ? value : null;
}

/** Browser preference, used until the visitor picks a language. */
export function browserLanguage(locale?: string): Language {
  const value = locale ?? (typeof navigator === "undefined" ? "" : navigator.language);
  if (value.toLowerCase().startsWith("th")) return "th";
  if (value.toLowerCase().startsWith("en")) return "en";
  return DEFAULT_LANGUAGE;
}

/** Saved choice, then browser preference, then Thai. */
export function readLanguage(storage?: Pick<Storage, "getItem">): Language {
  let saved: string | null = null;
  try {
    const source = storage ?? (typeof localStorage === "undefined" ? undefined : localStorage);
    saved = source?.getItem(LANGUAGE_STORAGE_KEY) ?? null;
  } catch {
    // Private mode can refuse storage. The browser language still works.
  }
  return parseLanguage(saved) ?? browserLanguage();
}

export function saveLanguage(language: Language, storage?: Pick<Storage, "setItem">): void {
  try {
    const target = storage ?? (typeof localStorage === "undefined" ? undefined : localStorage);
    target?.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // The page still switches for this visit, even if it cannot be remembered.
  }
}
