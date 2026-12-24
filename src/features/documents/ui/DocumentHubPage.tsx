import { CardGrid } from "@/shared/ui/CardGrid";
import { LinkCard } from "@/shared/ui/LinkCard";
import { PageBody } from "@/shared/ui/PageBody";
import { PageHero } from "@/shared/ui/PageHero";
import heroArt from "../assets/hero-documents.svg";
import { listFillableDocuments } from "../controllers/documentLists";
import { documentArt } from "./documentArt";

export function DocumentHubPage() {
  return (
    <>
      <PageHero
        title="ระบบทำเอกสาร"
        description="เลือกแบบฟอร์ม กรอกข้อมูล แล้วดาวน์โหลดเป็น PDF ข้อมูลที่กรอกในแบบฟอร์มไม่ถูกส่งออกจากเครื่อง"
        art={heroArt}
        tone="green"
      />
      <PageBody>
        <CardGrid>
          {listFillableDocuments().map(({ id, code, title, to, action }) => (
            <LinkCard
              key={id}
              label={code}
              title={title}
              art={documentArt(id)}
              tone="green"
              to={to}
              action={action}
            />
          ))}
        </CardGrid>
      </PageBody>
    </>
  );
}
