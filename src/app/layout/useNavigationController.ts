import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useLanguage } from "@/shared/i18n/languageContext";
import { navigationFor } from "./navigation";

/** Close the mobile menu on navigation, including browser back and forward. */
export function useNavigationController() {
  const location = useLocation();
  const { t } = useLanguage();
  const drawer = useRef<HTMLDialogElement>(null);
  const area = navigationFor(location.pathname);

  useEffect(() => {
    drawer.current?.close();
  }, [location]);

  return {
    ...area,
    title: t(area.title),
    links: area.links.map((link) => ({
      ...link,
      label: t(link.label),
      hint: link.hint ? t(link.hint) : undefined,
    })),
    drawer,
    openMenu: () => drawer.current?.showModal(),
    closeMenu: () => drawer.current?.close(),
  };
}
