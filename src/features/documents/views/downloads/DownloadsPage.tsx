import { useDownloadsController } from "@/controllers/documents/useDownloadsController";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageHero } from "@/shared/components/PageHero/PageHero";
import { Panel } from "@/shared/components/Panel/Panel";
import heroArt from "../../assets/hero-downloads.svg";
import { DownloadRow } from "./DownloadRow";

export function DownloadsPage() {
  const { codeRange, stats, documents, toggle } = useDownloadsController();

  return (
    <>
      <PageHero
        title="เอกสารเปล่า"
        note={{ icon: "download", text: codeRange }}
        stats={stats}
        tone="green"
        art={heroArt}
      />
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
