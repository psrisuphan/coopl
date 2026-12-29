import { ROUTES } from "@/shared/config/routes";

/** The ways to take entries out of the site or bring them in. */
export function exportTabs() {
  return [
    { label: "CSV / Excel", to: ROUTES.logExport },
    { label: "CPE-PT-02", to: ROUTES.logForm },
  ];
}
