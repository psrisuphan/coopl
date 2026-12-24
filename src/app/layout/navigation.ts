import { ROUTES } from "@/shared/config/routes";
import type { IconName } from "@/shared/models/IconName";

interface NavigationLink {
  label: string;
  icon: IconName;
  to: string;
  /** Only this exact address counts as the current page. */
  end?: boolean;
}

/** What the sidebar shows inside one part of the site. */
interface NavigationArea {
  title: string;
  links: NavigationLink[];
}

const HOME_AREA: NavigationArea = {
  title: "Central Hub",
  links: [
    { label: "หน้าหลัก", icon: "home", to: ROUTES.home },
    { label: "บันทึกงานรายวัน", icon: "calendar_month", to: ROUTES.dailyLog },
    { label: "ระบบทำเอกสาร", icon: "edit_document", to: ROUTES.documents },
  ],
};

const DAILY_LOG_AREA: NavigationArea = {
  title: "บันทึกงานรายวัน",
  links: [
    { label: "บันทึก", icon: "calendar_month", to: ROUTES.dailyLog, end: true },
    { label: "ส่งออก", icon: "download", to: ROUTES.logExport },
  ],
};

const DOCUMENTS_AREA: NavigationArea = {
  title: "ระบบทำเอกสาร",
  links: [
    { label: "หน้าหลัก", icon: "edit_document", to: ROUTES.documents },
    { label: "ดาวน์โหลดเอกสารเปล่า", icon: "download", to: ROUTES.downloads },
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
