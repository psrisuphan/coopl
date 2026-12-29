import { Link } from "react-router";
import { useAccountCardController } from "@/controllers/account/useAccountCardController";
import { Icon } from "@/shared/components/Icon/Icon";
import { ROUTES } from "@/shared/config/routes";
import { useLanguage } from "@/shared/i18n/languageContext";
import { ProfileDialog } from "../profile/ProfileDialog";
import styles from "./AccountCard.module.css";

/** Who is signed in, at the bottom of the sidebar. */
export function AccountCard({ onProfileClose }: { onProfileClose?: () => void } = {}) {
  const { account, accountName, isEditing, openProfile, closeProfile } =
    useAccountCardController();
  const { t } = useLanguage();

  switch (account.status) {
    case "unavailable":
      return null;
    case "loading":
      return <p className={styles.card}>{t("common.loadingAccount")}</p>;
    case "signed-out":
      return (
        <div className={styles.card}>
          {account.signInFailed && <p role="alert">{t("account.signInFailed")}</p>}
          <Link to={ROUTES.login} className={styles.action}>
            <Icon name="login" />
            {t("account.signIn")}
          </Link>
        </div>
      );
    case "failed":
      return (
        <div className={styles.card}>
          <p role="alert">{t("account.loadFailed")}</p>
          <button type="button" className={styles.action} onClick={account.retry}>
            {t("common.retry")}
          </button>
          <button type="button" className={styles.signOut} onClick={account.signOut}>
            <Icon name="logout" />
            {t("account.signOut")}
          </button>
        </div>
      );
    case "signed-in":
      return (
        <>
          <div className={styles.card}>
            <button
              type="button"
              className={styles.profile}
              title={t("account.editProfile")}
              onClick={openProfile}
            >
              <Icon name="account_circle" />
              <span className={styles.name}>
                {accountName}
                <small>{account.profile.email}</small>
              </span>
              <Icon name="settings" />
            </button>
            <button type="button" className={styles.signOut} onClick={account.signOut}>
              <Icon name="logout" />
              {t("account.signOut")}
            </button>
          </div>
          {isEditing && (
            <ProfileDialog
              key={account.profile.id}
              account={account}
              onClose={() => {
                closeProfile();
                onProfileClose?.();
              }}
            />
          )}
        </>
      );
  }
}
