import { Navigate } from "react-router";
import { isProfileComplete } from "@/rules/account/profileRules";
import { Button } from "@/shared/components/Button/Button";
import { ROUTES } from "@/shared/config/routes";
import { useLanguage } from "@/shared/i18n/languageContext";
import { AccountGate } from "../gate/AccountGate";
import { SetupForm } from "../profile/ProfileForm";
import { WelcomeLayout } from "../welcome/WelcomeLayout";

/** First visit: the internship dates are needed before anything else. */
export function SetupPage() {
  const { t } = useLanguage();
  return (
    <AccountGate>
      {(account) =>
        // Saving completes the profile, which moves on to the home page.
        isProfileComplete(account.profile) ? (
          <Navigate to={ROUTES.home} replace />
        ) : (
          <WelcomeLayout
            title={t("account.setup.title")}
            back={
              <Button variant="quiet" icon="logout" onClick={account.signOut}>
                {t("account.signOut")}
              </Button>
            }
          >
            <SetupForm key={account.profile.id} account={account} />
          </WelcomeLayout>
        )
      }
    </AccountGate>
  );
}
