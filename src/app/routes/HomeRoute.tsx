import { Navigate } from "react-router";
import { useAccount } from "@/controllers/account/accountContext";
import { useProgressController } from "@/controllers/dailyLog/useProgressController";
import { DocumentDeadlines } from "@/features/documents/hub/DocumentDeadlines";
import { InternshipPrompt } from "@/features/account/profile/InternshipPrompt";
import type { SignedInAccount } from "@/models/account/Account";
import { HomePage } from "@/features/portal/home/HomePage";
import { HomePageSkeleton } from "@/features/portal/home/HomePageSkeleton";
import { WelcomePage } from "@/features/portal/welcome/WelcomePage";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { ROUTES } from "@/shared/config/routes";
import { toLogOwner } from "./toLogOwner";

/** Signing in ends here, so new users are sent on to set up their profile. */
export function HomeRoute() {
  const account = useAccount();
  if (account.status === "loading") return <HomePageSkeleton />;
  if (account.status !== "signed-in") {
    const guest = account.status === "signed-out" || account.status === "unavailable";
    return (
      <WelcomePage
        canSignIn={account.status === "signed-out"}
        deadlines={guest && <DocumentDeadlines />}
      />
    );
  }
  const owner = toLogOwner(account.profile);
  if (!owner) return <Navigate to={ROUTES.setup} replace />;
  return <SignedInHome key={owner.id} owner={owner} account={account} />;
}

function SignedInHome({ owner, account }: { owner: LogOwner; account: SignedInAccount }) {
  const progress = useProgressController(owner);
  return (
    <HomePage
      userName={owner.name}
      deadlines={<DocumentDeadlines ownerId={account.userId} />}
      profilePrompt={<InternshipPrompt account={account} />}
      {...progress}
    />
  );
}
