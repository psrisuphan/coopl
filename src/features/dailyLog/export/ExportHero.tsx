import { PageHero } from "@/shared/components/PageHero/PageHero";
import { useLanguage } from "@/shared/i18n/languageContext";
import heroArt from "../assets/hero-export.svg";

/** The heading shared by the export pages. */
export function ExportHero() {
  const { t } = useLanguage();
  return <PageHero title={t("log.export.title")} tone="blue" art={heroArt} />;
}
