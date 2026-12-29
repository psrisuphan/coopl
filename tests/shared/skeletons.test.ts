import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { CalendarPageSkeleton } from "@/features/dailyLog/calendar/CalendarPageSkeleton";
import { ExportPageSkeleton } from "@/features/dailyLog/export/ExportPageSkeleton";
import { DocumentFormSkeleton } from "@/features/documents/form/DocumentFormSkeleton";
import { DocumentHubSkeleton } from "@/features/documents/hub/DocumentHubSkeleton";
import { HomePageSkeleton } from "@/features/portal/home/HomePageSkeleton";
import type { Language } from "@/shared/i18n/Language";
import { LanguageContext } from "@/shared/i18n/languageContext";
import { translate } from "@/shared/i18n/translate";

function render(language: Language, component: () => React.ReactElement) {
  return renderToStaticMarkup(createElement(LanguageContext.Provider, {
    value: {
      language,
      t: (key, params) => translate(language, key, params),
      setLanguage: () => undefined,
    },
  }, createElement(component)));
}

it.each([
  ["home", HomePageSkeleton, "common.loadingAccount"],
  ["document hub", DocumentHubSkeleton, "common.loadingAccount"],
  ["document form", DocumentFormSkeleton, "common.loadingAccount"],
  ["calendar", CalendarPageSkeleton, "log.loading"],
  ["export", ExportPageSkeleton, "log.loading"],
] as const)("renders an accessible %s skeleton in both languages", (_, Component, labelKey) => {
  for (const language of ["th", "en"] as const) {
    const html = render(language, Component);
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain(`aria-label="${translate(language, labelKey)}"`);
    expect(html).not.toContain("I agree");
  }
});
