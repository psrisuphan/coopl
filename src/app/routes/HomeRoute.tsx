import { Navigate } from "react-router";
import { useAccount } from "@/controllers/account/accountContext";
import { useProgressController } from "@/controllers/dailyLog/useProgressController";
import { HomePage } from "@/features/portal/home/HomePage";
import { WelcomePage } from "@/features/portal/welcome/WelcomePage";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { ROUTES } from "@/shared/config/routes";
import { toLogOwner } from "./toLogOwner";

/** Signing in ends here, so new users are sent on to set up their profile. */
export function HomeRoute() {
  const account = useAccount();
  if (account.status !== "signed-in") {
    return <WelcomePage canSignIn={account.status === "signed-out"} />;
  }
  const owner = toLogOwner(account.profile);
  if (!owner) return <Navigate to={ROUTES.setup} replace />;
  return <SignedInHome owner={owner} />;
}

function SignedInHome({ owner }: { owner: LogOwner }) {
  const progress = useProgressController(owner);
  return <HomePage userName={owner.name} {...progress} />;
}
