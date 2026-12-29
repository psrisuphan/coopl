import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useAccount } from "@/controllers/account/accountContext";
import type { SignedInAccount } from "@/models/account/Account";
import { Button } from "@/shared/components/Button/Button";
import { Loading } from "@/shared/components/Loading/Loading";
import { Notice } from "@/shared/components/Notice/Notice";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { useLanguage } from "@/shared/i18n/languageContext";
import { ROUTES } from "@/shared/config/routes";

interface AccountGateProps {
  children: (account: SignedInAccount) => ReactNode;
}

/** Shows its content only to someone who is signed in. */
export function AccountGate({ children }: AccountGateProps) {
  const account = useAccount();
  const { t } = useLanguage();

  switch (account.status) {
    case "signed-in":
      return children(account);
    case "loading":
      return <Loading label={t("common.loadingAccount")} />;
    case "failed":
      return (
        <PageBody>
          <Notice tone="error">
            {t("account.gateLoadFailed")}
            <Button variant="quiet" onClick={account.retry}>
              {t("common.retry")}
            </Button>
          </Notice>
        </PageBody>
      );
    default:
      return <Navigate to={ROUTES.login} replace />;
  }
}
