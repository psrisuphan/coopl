import { ROUTES } from "@/shared/config/routes";
import type { Translate } from "@/shared/i18n/translate";

/** The ways to take entries out of the site. */
export function exportTabs(t: Translate) {
  return [
    { label: "CSV / Excel", to: ROUTES.logExport },
    { label: "CPE-PT-02", to: ROUTES.logForm },
    { label: t("log.export.tabMonthly"), to: ROUTES.logReport },
  ];
}
