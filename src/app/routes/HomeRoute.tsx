import { Navigate } from "react-router";
import { useAccount } from "@/features/account/controllers/accountContext";
import { useProgressController } from "@/features/dailyLog/controllers/useProgressController";
import type { LogOwner } from "@/features/dailyLog/models/LogOwner";
import {
  useDocumentHubController,
} from "@/features/documents/controllers/useDocumentHubController";
import { HomePage } from "@/features/portal/views/home/HomePage";
import { WelcomePage } from "@/features/portal/views/welcome/WelcomePage";
import { ROUTES } from "@/shared/config/routes";
import { toLogOwner } from "./toLogOwner";

/** Signing in ends here, so new users are sent on to set up their profile. */
export function HomeRoute() {
  const account = useAccount();
  const { countText } = useDocumentHubController();
  if (account.status !== "signed-in") {
    return <WelcomePage canSignIn={account.status === "signed-out"} documentsNote={countText} />;
  }
  const owner = toLogOwner(account.profile);
  if (!owner) return <Navigate to={ROUTES.setup} replace />;
  return <SignedInHome owner={owner} documentsNote={countText} />;
}

function SignedInHome({ owner, documentsNote }: { owner: LogOwner; documentsNote: string }) {
  const progress = useProgressController(owner);
  return <HomePage userName={owner.name} documentsNote={documentsNote} {...progress} />;
}
