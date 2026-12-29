import type { ReactNode } from "react";
import { ButtonLink } from "@/shared/components/Button/ButtonLink";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageHero } from "@/shared/components/PageHero/PageHero";
import { PlannerArt } from "@/shared/components/PlannerArt/PlannerArt";
import { PreferenceToggles } from "@/shared/components/PreferenceToggles/PreferenceToggles";
import { ROUTES } from "@/shared/config/routes";
import { useLanguage } from "@/shared/i18n/languageContext";
import { SystemCards } from "../cards/SystemCards";
import styles from "./WelcomePage.module.css";

interface WelcomePageProps {
  canSignIn: boolean;
  deadlines: ReactNode;
}

/** The first page for visitors. Documents work without signing in. */
export function WelcomePage({ canSignIn, deadlines }: WelcomePageProps) {
  const { t } = useLanguage();
  return (
    <>
      <PageHero
        title={t("portal.welcome.title")}
        note={{ icon: "description", text: t("portal.welcome.note") }}
        tone="blue"
        art={<PlannerArt size="small" />}
      >
        <div className={styles.action}>
          <PreferenceToggles className={styles.toggles} />
          {canSignIn && (
            <ButtonLink to={ROUTES.login} icon="login">
              {t("portal.welcome.signIn")}
            </ButtonLink>
          )}
        </div>
      </PageHero>
      <PageBody>
        {deadlines}
        <SystemCards signedIn={false} />
      </PageBody>
    </>
  );
}
