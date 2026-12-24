import { ButtonLink } from "@/shared/components/Button/ButtonLink";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageHero } from "@/shared/components/PageHero/PageHero";
import { PlannerArt } from "@/shared/components/PlannerArt/PlannerArt";
import { ROUTES } from "@/shared/config/routes";
import type { Stat } from "@/shared/models/Stat";
import { SystemCards } from "../cards/SystemCards";
import styles from "./HomePage.module.css";

interface HomePageProps {
  userName: string;
  periodText: string;
  stats: Stat[];
  /** Missing until the entries are loaded. */
  percent?: number;
  today?: { tone: "done" | "todo" | "off"; text: string };
  nextStep: string;
  recordedText: string;
  documentsNote: string;
}

/** The first page for someone who is signed in. */
export function HomePage(props: HomePageProps) {
  const { userName, periodText, stats, percent, today, nextStep } = props;

  return (
    <>
      <PageHero
        title={`สวัสดี, ${userName}`}
        note={{ icon: "work", text: periodText }}
        stats={stats}
        percent={percent}
        tone="blue"
        art={<PlannerArt size="small" />}
      >
        {today && (
          <p className={styles.today} data-look={today.tone}>
            {today.text}
          </p>
        )}
        <div className={styles.action}>
          <ButtonLink to={ROUTES.dailyLog} icon="edit_calendar">
            {nextStep}
          </ButtonLink>
        </div>
      </PageHero>
      <PageBody>
        <SystemCards dailyLogNote={props.recordedText} documentsNote={props.documentsNote} />
      </PageBody>
    </>
  );
}
