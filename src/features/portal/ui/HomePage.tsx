import type { ReactNode } from "react";
import heroArt from "@/shared/assets/art/hero-daily-log.svg";
import { ROUTES } from "@/shared/config/routes";
import { CardGrid } from "@/shared/ui/CardGrid";
import { LinkCard } from "@/shared/ui/LinkCard";
import { PageBody } from "@/shared/ui/PageBody";
import { PageHero } from "@/shared/ui/PageHero";
import dailyLogArt from "../assets/portal-daily-log.svg";
import documentsArt from "../assets/portal-documents.svg";

interface HomePageProps {
  /** Set when someone is signed in. */
  userName?: string;
  summary?: ReactNode;
}

export function HomePage({ userName, summary }: HomePageProps) {
  return (
    <>
      <PageHero
        title={userName ? `สวัสดี, ${userName}` : "ระบบจัดการเอกสารสหกิจศึกษา"}
        description="กรอกแบบฟอร์ม CPE-PT ดาวน์โหลดเอกสารเปล่า และบันทึกงานรายวัน"
        art={heroArt}
        tone="blue"
      >
        {summary}
      </PageHero>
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
            to={ROUTES.dailyLog}
            action="เปิดใช้งาน"
          />
        </CardGrid>
      </PageBody>
    </>
  );
}
