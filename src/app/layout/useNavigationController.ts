import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useAccount } from "@/controllers/account/accountContext";
import { ROUTES } from "@/shared/config/routes";
import { useLanguage } from "@/shared/i18n/languageContext";
import { navigationFor } from "./navigation";

/** Close the mobile menu on navigation, including browser back and forward. */
export function useNavigationController() {
  const location = useLocation();
  const account = useAccount();
  const signedOut = account.status === "signed-out" || account.status === "unavailable";
  const { t } = useLanguage();
  const drawer = useRef<HTMLDialogElement>(null);
  const area = navigationFor(location.pathname);

  useEffect(() => {
    drawer.current?.close();
  }, [location]);

  return {
    ...area,
    title: t(area.title),
    links: area.links.map((link) => {
      const needsSignIn = signedOut && link.to === ROUTES.dailyLog;
      return {
        ...link,
        to: needsSignIn ? ROUTES.login : link.to,
        label: t(link.label),
        hint: needsSignIn ? t("nav.dailyLogSignIn") : link.hint ? t(link.hint) : undefined,
      };
    }),
    drawer,
    openMenu: () => drawer.current?.showModal(),
    closeMenu: () => drawer.current?.close(),
  };
}
