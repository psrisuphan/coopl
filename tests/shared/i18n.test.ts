import { afterEach, expect, it, vi } from "vitest";
import { en } from "@/shared/i18n/messages/en";
import { th } from "@/shared/i18n/messages/th";
import { browserLanguage, parseLanguage, readLanguage, saveLanguage, LANGUAGE_STORAGE_KEY } from "@/shared/i18n/storage";
import { translate } from "@/shared/i18n/translate";

afterEach(() => vi.unstubAllGlobals());

it("has the same messages in Thai and English, none empty", () => {
  expect(Object.keys(en).sort()).toEqual(Object.keys(th).sort());
  for (const key of Object.keys(th) as (keyof typeof th)[]) {
    expect(th[key].trim(), key).not.toBe("");
    if (key !== "home.remainingSuffix") expect(en[key].trim(), key).not.toBe("");
  }
});

it("fills in placeholders and keeps the chosen language", () => {
  expect(translate("th", "docs.form.page", { page: 2, total: 5 })).toBe("หน้า 2 / 5");
  expect(translate("en", "docs.form.page", { page: 2, total: 5 })).toBe("Page 2 / 5");
  expect(translate("en", "nav.home")).toBe("Home");
  expect(translate("th", "docs.deadline.inDays", { days: 3 })).toBe("อีก 3 วัน");
  expect(translate("en", "docs.deadline.inDays", { days: 3 })).toBe("In 3 days");
});

it("detects only Thai and English browser languages, falling back to Thai", () => {
  expect(browserLanguage("th-TH")).toBe("th");
  expect(browserLanguage("en-GB")).toBe("en");
  expect(browserLanguage("fr-FR")).toBe("th");
  expect(browserLanguage("")).toBe("th");
});

it("uses a saved choice before the browser language", () => {
  const storage = { value: null as string | null, getItem: () => null as string | null };
  storage.getItem = () => storage.value;
  const setItem = vi.fn((_key: string, value: string) => { storage.value = value; });
  vi.stubGlobal("navigator", { language: "en-US" });

  expect(readLanguage({ getItem: () => null })).toBe("en");
  expect(readLanguage({ getItem: () => "th" })).toBe("th");
  expect(readLanguage({ getItem: () => "en" })).toBe("en");

  saveLanguage("th", { setItem });
  expect(setItem).toHaveBeenCalledWith(LANGUAGE_STORAGE_KEY, "th");
});

it("falls back safely when storage is unavailable or invalid", () => {
  vi.stubGlobal("navigator", { language: "th-TH" });
  expect(parseLanguage("en")).toBe("en");
  expect(parseLanguage("fr")).toBeNull();
  expect(readLanguage({ getItem: () => "fr" })).toBe("th");
  expect(readLanguage({ getItem: () => { throw new Error("blocked"); } })).toBe("th");
  expect(() => saveLanguage("en", { setItem: () => { throw new Error("blocked"); } })).not.toThrow();
});
