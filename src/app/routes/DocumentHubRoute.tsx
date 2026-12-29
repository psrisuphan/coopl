import { useAccount } from "@/controllers/account/accountContext";
import { DocumentHubSkeleton } from "@/features/documents/hub/DocumentHubSkeleton";
import { DocumentHubPage } from "@/features/documents/hub/DocumentHubPage";

export function DocumentHubRoute() {
  const account = useAccount();
  if (account.status === "loading" && !account.userId) return <DocumentHubSkeleton />;
  const ownerId = "userId" in account ? account.userId : undefined;
  return <DocumentHubPage key={ownerId ?? "guest"} ownerId={ownerId} />;
}
