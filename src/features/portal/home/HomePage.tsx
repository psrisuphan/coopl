import type { ReactNode } from "react";
import { ButtonLink } from "@/shared/components/Button/ButtonLink";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageHero } from "@/shared/components/PageHero/PageHero";
import { PlannerArt } from "@/shared/components/PlannerArt/PlannerArt";
import type { Day } from "@/shared/lib/days";
import { useLanguage } from "@/shared/i18n/languageContext";
import { MissingDays } from "./MissingDays";
import { SystemCards } from "../cards/SystemCards";
import styles from "./HomePage.module.css";
import { InternshipChart, type ChartProgress } from "./InternshipChart";

interface HomePageProps {
  deadlines: ReactNode;
  profilePrompt?: ReactNode;
  missingDays: Day[];
  userName: string;
  periodText: string;
  progress: ChartProgress;
  today: { tone: "done" | "todo" | "off"; text: string };
  nextStep: string;
  nextStepTo: string;
}

/** The first page for someone who is signed in. */
export function HomePage({
  deadlines, profilePrompt, missingDays, userName, periodText, today, nextStep, nextStepTo, progress,
}: HomePageProps) {
  const { t } = useLanguage();
  return (
    <>
      <PageHero
        title={t("home.greeting", { name: userName })}
        note={{ icon: "work", text: periodText }}
        tone="blue"
        art={<div className={styles.art}><PlannerArt size="small" /></div>}
      >
        <InternshipChart progress={progress} />
        <div className={styles.action}>
          <ButtonLink to={nextStepTo} icon="edit_calendar">
            {nextStep}
          </ButtonLink>
          <p className={styles.today} data-look={today.tone} role="status">
            {today.text}
          </p>
        </div>
      </PageHero>
      <PageBody>
        {missingDays.length > 0 && <MissingDays days={missingDays} />}
        {deadlines}
        {profilePrompt}
        <SystemCards />
      </PageBody>
    </>
  );
}
