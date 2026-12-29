import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import policy from "@/data/account/policy.json";
import { PolicyDialog } from "@/features/account/profile/PolicyDialog";
import { LanguageContext } from "@/shared/i18n/languageContext";
import type { Language } from "@/shared/i18n/Language";
import { translate } from "@/shared/i18n/translate";

function inLanguage(language: Language, child: React.ReactElement) {
  return createElement(LanguageContext.Provider, {
    value: {
      language,
      t: (key, params) => translate(language, key, params),
      setLanguage: () => undefined,
    },
  }, child);
}

it("shows the privacy notice and terms in the interface language", () => {
  const thai = renderToStaticMarkup(inLanguage("th", createElement(PolicyDialog, { onClose: () => {}, onAccept: () => {} })));
  expect(thai).toContain("นโยบายการเก็บข้อมูลและข้อกำหนดการใช้งาน");
  expect(thai).toContain("ยอมรับ");

  const english = renderToStaticMarkup(inLanguage("en", createElement(PolicyDialog, { onClose: () => {}, onAccept: () => {} })));
  expect(english).toContain("Privacy notice and terms of use");
  expect(english).toContain("Accept");
  expect(english).toContain("The Thai version is authoritative.");
  expect(english).toContain(policy.en.sections[0]!.title);
  expect(policy.en.sections).toHaveLength(policy.sections.length);
});
