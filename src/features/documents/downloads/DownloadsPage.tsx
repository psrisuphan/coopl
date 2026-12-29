import { useDownloadsController } from "@/controllers/documents/useDownloadsController";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageHero } from "@/shared/components/PageHero/PageHero";
import { useLanguage } from "@/shared/i18n/languageContext";
import { Panel } from "@/shared/components/Panel/Panel";
import heroArt from "../assets/hero-downloads.svg";
import { DownloadRow } from "./DownloadRow";

export function DownloadsPage() {
  const { documents, toggle } = useDownloadsController();
  const { t } = useLanguage();

  return (
    <>
      <PageHero title={t("docs.downloads.title")} tone="green" art={heroArt} />
      <PageBody>
        <Panel>
          <ul>
            {documents.map((document) => (
              <DownloadRow
                key={document.id}
                document={document}
                onToggle={() => toggle(document.id)}
              />
            ))}
          </ul>
        </Panel>
      </PageBody>
    </>
  );
}
