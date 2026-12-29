import { CardGrid } from "@/shared/components/CardGrid/CardGrid";
import { LinkCard } from "@/shared/components/LinkCard/LinkCard";
import { ROUTES } from "@/shared/config/routes";
import { useLanguage } from "@/shared/i18n/languageContext";
import dailyLogArt from "../assets/portal-daily-log.svg";
import documentsArt from "../assets/portal-documents.svg";

/** One card for each part of the site. */
export function SystemCards() {
  const { t } = useLanguage();
  return (
    <CardGrid size="large">
      <LinkCard
        size="large"
        title={t("portal.cards.dailyLog")}
        art={dailyLogArt}
        tone="blue"
        to={ROUTES.dailyLog}
        action={t("portal.cards.openCalendar")}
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
