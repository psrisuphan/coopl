import type { MessageKey } from "@/shared/i18n/messages/th";
import { ROUTES } from "@/shared/config/routes";
import type { IconName } from "@/shared/models/IconName";

interface NavigationLink {
  label: MessageKey;
  icon: IconName;
  to: string;
  /** Only this exact address counts as the current page. */
  end?: boolean;
  /** A small manga-style callout under the link. */
  hint?: MessageKey;
}

/** What the sidebar shows inside one part of the site. */
interface NavigationArea {
  title: MessageKey;
  links: NavigationLink[];
}

const HOME_AREA: NavigationArea = {
  title: "nav.coopl",
  links: [
    { label: "nav.home", icon: "home", to: ROUTES.home },
    { label: "nav.dailyLog", icon: "calendar_month", to: ROUTES.dailyLog },
    { label: "nav.documents", icon: "edit_document", to: ROUTES.documents },
  ],
};

const DAILY_LOG_AREA: NavigationArea = {
  title: "nav.dailyLog",
  links: [
    { label: "nav.log", icon: "calendar_month", to: ROUTES.dailyLog, end: true },
    { label: "nav.export", icon: "download", to: ROUTES.logExport, hint: "nav.exportHint" },
  ],
};

const DOCUMENTS_AREA: NavigationArea = {
  title: "nav.documents",
  links: [
    { label: "nav.allForms", icon: "edit_document", to: ROUTES.documents },
    { label: "nav.blankForms", icon: "download", to: ROUTES.downloads },
  ],
};

/** Each part of the site has its own links, plus a way back to the hub. */
export function navigationFor(pathname: string) {
  if (pathname.startsWith(ROUTES.dailyLog)) return { ...DAILY_LOG_AREA, isHub: false };
  if (pathname.startsWith(ROUTES.documents) || pathname.startsWith(ROUTES.downloads)) {
    return { ...DOCUMENTS_AREA, isHub: false };
  }
  return { ...HOME_AREA, isHub: true };
}
