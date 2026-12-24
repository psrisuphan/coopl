import { Navigate } from "react-router";
import { useAccount } from "@/features/account/controllers/AccountProvider";
import { isProfileComplete } from "@/features/account/domain/profile";
import { HomePage } from "@/features/portal/ui/HomePage";
import { ROUTES } from "@/shared/config/routes";

/** Signing in ends here, so new users are sent on to set up their profile. */
export function HomeRoute() {
  const account = useAccount();
  const needsSetup = account.status === "signed-in" && !isProfileComplete(account.profile);
  return needsSetup ? <Navigate to={ROUTES.profile} replace /> : <HomePage />;
}
