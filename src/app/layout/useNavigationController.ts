import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { navigationFor } from "./navigation";

/** Close the mobile menu on navigation, including browser back and forward. */
export function useNavigationController() {
  const location = useLocation();
  const drawer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    drawer.current?.close();
  }, [location]);

  return {
    ...navigationFor(location.pathname),
    drawer,
    openMenu: () => drawer.current?.showModal(),
    closeMenu: () => drawer.current?.close(),
  };
}
