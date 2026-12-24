import { useLocation } from "react-router";
import { navigationFor } from "./navigation";

/** The sidebar content for the page that is open. */
export function useNavigationController() {
  return navigationFor(useLocation().pathname);
}
