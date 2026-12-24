import { CardGrid } from "@/shared/components/CardGrid/CardGrid";
import { LinkCard } from "@/shared/components/LinkCard/LinkCard";
import { ROUTES } from "@/shared/config/routes";
import dailyLogArt from "../../assets/portal-daily-log.svg";
import documentsArt from "../../assets/portal-documents.svg";
import styles from "./SystemCards.module.css";

interface SystemCardsProps {
  /** Short facts shown on the cards. */
  dailyLogNote: string;
  documentsNote: string;
}

/** One card for each part of the site. */
export function SystemCards({ dailyLogNote, documentsNote }: SystemCardsProps) {
  return (
    <>
      <h2 className={styles.title}>เลือกใช้งาน</h2>
      <CardGrid size="large">
        <LinkCard
          size="large"
          title="บันทึกงานรายวัน"
          note={dailyLogNote}
          art={dailyLogArt}
          tone="blue"
          to={ROUTES.dailyLog}
          action="เปิดใช้งาน"
        />
        <LinkCard
          size="large"
          title="เอกสารฝึกงาน"
          note={documentsNote}
          art={documentsArt}
          tone="green"
          to={ROUTES.documents}
          action="เปิดใช้งาน"
        />
      </CardGrid>
    </>
  );
}
