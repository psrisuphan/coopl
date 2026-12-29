import type { ReactNode } from "react";
import { Button } from "@/shared/components/Button/Button";
import { ButtonLink } from "@/shared/components/Button/ButtonLink";
import { Notice } from "@/shared/components/Notice/Notice";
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
  entriesFailed: boolean;
  retryEntries?: () => void;
}

/** The first page for someone who is signed in. */
export function HomePage({
  deadlines, profilePrompt, missingDays, userName, periodText, today, nextStep, nextStepTo, progress,
  entriesFailed, retryEntries,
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
        {entriesFailed && (
          <div className={styles.loadError}>
            <Notice tone="error">
              {t("log.loadFailed")}
              {retryEntries && (
                <Button variant="quiet" onClick={retryEntries}>
                  {t("log.retry")}
                </Button>
              )}
            </Notice>
          </div>
        )}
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
