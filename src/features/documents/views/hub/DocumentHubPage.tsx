import { useDocumentHubController } from "@/controllers/documents/useDocumentHubController";
import { CardGrid } from "@/shared/components/CardGrid/CardGrid";
import { LinkCard } from "@/shared/components/LinkCard/LinkCard";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageHero } from "@/shared/components/PageHero/PageHero";
import heroArt from "../../assets/hero-documents.svg";
import { documentArt } from "../shared/documentArt";

export function DocumentHubPage() {
  const { codeRange, stats, documents } = useDocumentHubController();

  return (
    <>
      <PageHero
        title="ระบบทำเอกสาร"
        note={{ icon: "description", text: codeRange }}
        stats={stats}
        tone="green"
        art={heroArt}
      />
      <PageBody>
        <CardGrid>
          {documents.map(({ id, code, title, to, action, tone }) => (
            <LinkCard
              key={id}
              label={code}
              title={title}
              art={documentArt(id)}
              tone={tone}
              to={to}
              action={action}
            />
          ))}
        </CardGrid>
      </PageBody>
    </>
  );
}
