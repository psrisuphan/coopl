import { ROUTES } from "@/shared/config/routes";

/** The ways to take entries out of the site. */
export const EXPORT_TABS = [
  { label: "CSV / Excel", to: ROUTES.logExport },
  { label: "CPE-PT-02", to: ROUTES.logForm },
  { label: "สรุปรายเดือน", to: ROUTES.logReport },
];
