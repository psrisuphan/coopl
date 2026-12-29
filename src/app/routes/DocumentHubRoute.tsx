import { useAccount } from "@/controllers/account/accountContext";
import { DocumentHubPage } from "@/features/documents/hub/DocumentHubPage";
import { Loading } from "@/shared/components/Loading/Loading";
import { useLanguage } from "@/shared/i18n/languageContext";

export function DocumentHubRoute() {
  const account = useAccount();
  const { t } = useLanguage();
  if (account.status === "loading" && !account.userId) return <Loading label={t("common.loadingAccount")} />;
  const ownerId = "userId" in account ? account.userId : undefined;
  return <DocumentHubPage key={ownerId ?? "guest"} ownerId={ownerId} />;
}
