import { Navigate } from "react-router";
import { useAccount } from "@/features/account/controllers/AccountProvider";
import { HomeSummary } from "@/features/dailyLog/ui/HomeSummary";
import { HomePage } from "@/features/portal/ui/HomePage";
import { ROUTES } from "@/shared/config/routes";
import { toLogOwner } from "./logOwner";

/** Signing in ends here, so new users are sent on to set up their profile. */
export function HomeRoute() {
  const account = useAccount();
  if (account.status !== "signed-in") return <HomePage />;

  const owner = toLogOwner(account.profile);
  if (!owner) return <Navigate to={ROUTES.profile} replace />;
  return <HomePage userName={owner.name} summary={<HomeSummary owner={owner} />} />;
}
