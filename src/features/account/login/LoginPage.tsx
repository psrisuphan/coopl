import { Navigate } from "react-router";
import { useAccount } from "@/controllers/account/accountContext";
import googleLogo from "@/shared/assets/art/google-g.svg";
import { BackLink } from "@/shared/components/BackLink/BackLink";
import { Notice } from "@/shared/components/Notice/Notice";
import { ROUTES } from "@/shared/config/routes";
import { useLanguage } from "@/shared/i18n/languageContext";
import { WelcomeLayout } from "../welcome/WelcomeLayout";
import styles from "./LoginPage.module.css";

export function LoginPage() {
  const account = useAccount();
  const { t } = useLanguage();
  if (account.status === "signed-in") return <Navigate to={ROUTES.home} replace />;

  return (
    <WelcomeLayout
      title={t("account.login.title")}
      back={<BackLink to={ROUTES.home}>{t("common.home")}</BackLink>}
    >
      <p>{t("account.login.note")}</p>
      {account.status === "signed-out" && account.signInFailed && (
        <Notice tone="error">{t("account.login.failed")}</Notice>
      )}
      {account.status === "unavailable" ? (
        <Notice tone="warning">{t("account.login.unavailable")}</Notice>
      ) : (
        <button
          type="button"
          className={styles.google}
          disabled={account.signingIn}
          aria-busy={account.signingIn}
          onClick={account.signIn}
        >
          <img src={googleLogo} alt="" />
          {account.signingIn ? t("account.login.redirecting") : t("account.login.google")}
        </button>
      )}
    </WelcomeLayout>
  );
}
