import { useAccount } from "@/controllers/account/accountContext";
import { DocumentHubPage } from "@/features/documents/hub/DocumentHubPage";
import { Loading } from "@/shared/components/Loading/Loading";

export function DocumentHubRoute() {
  const account = useAccount();
  if (account.status === "loading" && !account.userId) return <Loading label="กำลังโหลดข้อมูลบัญชี…" />;
  const ownerId = "userId" in account ? account.userId : undefined;
  return <DocumentHubPage key={ownerId ?? "guest"} ownerId={ownerId} />;
}
