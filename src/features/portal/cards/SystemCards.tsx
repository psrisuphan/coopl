import { CardGrid } from "@/shared/components/CardGrid/CardGrid";
import { LinkCard } from "@/shared/components/LinkCard/LinkCard";
import { ROUTES } from "@/shared/config/routes";
import { useLanguage } from "@/shared/i18n/languageContext";
import dailyLogArt from "../assets/portal-daily-log.svg";
import documentsArt from "../assets/portal-documents.svg";

interface SystemCardsProps {
  /** Signed-out visitors can open the documents, but the daily log needs an account. */
  signedIn?: boolean;
}

/** One card for each part of the site. */
export function SystemCards({ signedIn = true }: SystemCardsProps) {
  const { t } = useLanguage();
  return (
    <CardGrid size="large">
      <LinkCard
        size="large"
        title={t("portal.cards.dailyLog")}
        label={signedIn ? undefined : t("portal.cards.signInRequired")}
        art={dailyLogArt}
        tone="blue"
        to={signedIn ? ROUTES.dailyLog : ROUTES.login}
        action={t(signedIn ? "portal.cards.openCalendar" : "portal.cards.signInToOpen")}
      />
      <LinkCard
        size="large"
        title={t("portal.cards.documents")}
        art={documentsArt}
        tone="green"
        to={ROUTES.documents}
        action={t("portal.cards.chooseForm")}
      />
    </CardGrid>
  );
}
