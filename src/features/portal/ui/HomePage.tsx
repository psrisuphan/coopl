import { LEGACY_LINKS } from "@/shared/config/legacyApp";
import { ROUTES } from "@/shared/config/routes";
import { CardGrid } from "@/shared/ui/CardGrid";
import { LinkCard } from "@/shared/ui/LinkCard";
import { PageBody } from "@/shared/ui/PageBody";
import { PageHero } from "@/shared/ui/PageHero";
import heroArt from "@/shared/assets/art/hero-daily-log.svg";
import dailyLogArt from "../assets/portal-daily-log.svg";
import documentsArt from "../assets/portal-documents.svg";

export function HomePage() {
  return (
    <>
      <PageHero
        title="ระบบจัดการเอกสารสหกิจศึกษา"
        description="กรอกแบบฟอร์ม CPE-PT ดาวน์โหลดเอกสารเปล่า และบันทึกงานรายวัน"
        art={heroArt}
        tone="blue"
      />
      <PageBody>
        <CardGrid>
          <LinkCard
            title="เอกสารฝึกงาน"
            art={documentsArt}
            tone="green"
            to={ROUTES.documents}
            action="เปิดใช้งาน"
          />
          <LinkCard
            title="บันทึกงานรายวัน"
            art={dailyLogArt}
            tone="blue"
            to={LEGACY_LINKS.dailyLog}
            action="เปิดในระบบเดิม"
          />
        </CardGrid>
      </PageBody>
    </>
  );
}
