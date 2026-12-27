import { CardGrid } from "@/shared/components/CardGrid/CardGrid";
import { LinkCard } from "@/shared/components/LinkCard/LinkCard";
import { ROUTES } from "@/shared/config/routes";
import dailyLogArt from "../assets/portal-daily-log.svg";
import documentsArt from "../assets/portal-documents.svg";

/** One card for each part of the site. */
export function SystemCards() {
  return (
    <CardGrid size="large">
      <LinkCard
        size="large"
        title="บันทึกงานรายวัน"
        art={dailyLogArt}
        tone="blue"
        to={ROUTES.dailyLog}
        action="เปิดปฏิทิน"
      />
      <LinkCard
        size="large"
        title="เอกสารฝึกงาน"
        art={documentsArt}
        tone="green"
        to={ROUTES.documents}
        action="เลือกแบบฟอร์ม"
      />
    </CardGrid>
  );
}
